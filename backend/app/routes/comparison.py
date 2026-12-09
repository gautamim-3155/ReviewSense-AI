
from collections import defaultdict

from fastapi import APIRouter, HTTPException, Query

from app.database import reviews_collection
from app.services.aspect_service import analyze_aspects

router = APIRouter(
    prefix="/api/comparison",
    tags=["Product Comparison"]
)


def get_product_names():
    names = reviews_collection.distinct("product_name")

    return sorted({
        name.strip()
        for name in names
        if isinstance(name, str) and name.strip()
    }, key=str.lower)


def calculate_product_stats(product_name):
    reviews = list(
        reviews_collection.find({
            "product_name": product_name
        })
    )

    if not reviews:
        raise HTTPException(
            status_code=404,
            detail=f"No reviews found for {product_name}."
        )

    sentiments = {
        "positive": 0,
        "negative": 0,
        "neutral": 0
    }

    ratings = []
    aspect_data = defaultdict(
        lambda: {
            "positive": 0,
            "negative": 0,
            "neutral": 0
        }
    )

    for review in reviews:
        sentiment = review.get("sentiment")

        if sentiment in sentiments:
            sentiments[sentiment] += 1

        rating = review.get("rating")
        if isinstance(rating, (int, float)) and 1 <= rating <= 5:
            ratings.append(float(rating))

        text = review.get("text", "")

        if isinstance(text, str) and text.strip():
            try:
                aspects = analyze_aspects(text)

                for item in aspects:
                    aspect = item["aspect"]
                    aspect_sentiment = item["sentiment"]

                    if aspect_sentiment in {
                        "positive", "negative", "neutral"
                    }:
                        aspect_data[aspect][aspect_sentiment] += 1

            except Exception:
                pass

    total = len(reviews)
    analyzed = sum(sentiments.values())

    sentiment_percentages = {
        key: round(value / analyzed * 100, 2) if analyzed else 0
        for key, value in sentiments.items()
    }

    aspect_summary = []

    for aspect, counts in aspect_data.items():
        aspect_total = sum(counts.values())

        aspect_summary.append({
            "aspect": aspect,
            "total_mentions": aspect_total,
            "positive": counts["positive"],
            "negative": counts["negative"],
            "neutral": counts["neutral"],
            "positive_percentage": round(
                counts["positive"] / aspect_total * 100, 2
            ) if aspect_total else 0
        })

    aspect_summary.sort(
        key=lambda item: item["total_mentions"],
        reverse=True
    )

    return {
        "product_name": product_name,
        "total_reviews": total,
        "analyzed_reviews": analyzed,
        "average_rating": round(
            sum(ratings) / len(ratings), 2
        ) if ratings else None,
        "ratings_available": len(ratings),
        "sentiment": sentiments,
        "sentiment_percentages": sentiment_percentages,
        "aspects": aspect_summary
    }


@router.get("/products")
def list_comparable_products():
    products = get_product_names()

    return {
        "total_products": len(products),
        "products": products
    }


@router.get("/compare")
def compare_products(
    product_a: str = Query(..., min_length=1),
    product_b: str = Query(..., min_length=1)
):
    product_a = product_a.strip()
    product_b = product_b.strip()

    if product_a.casefold() == product_b.casefold():
        raise HTTPException(
            status_code=400,
            detail="Please select two different products."
        )

    product_a_data = calculate_product_stats(product_a)
    product_b_data = calculate_product_stats(product_b)

    # Higher positive percentage and average rating are favorable.
    # Lower negative percentage is favorable.
    score_a = (
        product_a_data["sentiment_percentages"]["positive"]
        - product_a_data["sentiment_percentages"]["negative"]
    )
    score_b = (
        product_b_data["sentiment_percentages"]["positive"]
        - product_b_data["sentiment_percentages"]["negative"]
    )

    if score_a > score_b:
        winner = product_a
    elif score_b > score_a:
        winner = product_b
    else:
        rating_a = product_a_data["average_rating"]
        rating_b = product_b_data["average_rating"]

        if rating_a is not None and rating_b is not None:
            if rating_a > rating_b:
                winner = product_a
            elif rating_b > rating_a:
                winner = product_b
            else:
                winner = None
        else:
            winner = None

    return {
        "product_a": product_a_data,
        "product_b": product_b_data,
        "comparison": {
            "winner": winner,
            "score_a": round(score_a, 2),
            "score_b": round(score_b, 2),
            "method": "positive_percentage_minus_negative_percentage"
        }
    }
