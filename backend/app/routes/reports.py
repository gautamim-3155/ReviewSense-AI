
import csv
from collections import Counter
from io import StringIO
from datetime import datetime

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.database import reviews_collection

router = APIRouter(
    prefix="/api/reports",
    tags=["Reports"]
)


@router.get("/summary")
def get_report_summary():
    reviews = list(reviews_collection.find())

    sentiments = Counter()
    sources = Counter()
    ratings = []

    for review in reviews:
        sentiment = review.get("sentiment")

        if sentiment in ("positive", "negative", "neutral"):
            sentiments[sentiment] += 1

        source = review.get("source", "unknown")
        sources[source] += 1

        rating = review.get("rating")

        if isinstance(rating, (int, float)) and 1 <= rating <= 5:
            ratings.append(float(rating))

    total = len(reviews)
    analyzed = sum(sentiments.values())

    sentiment_percentages = {
        name: round(count / analyzed * 100, 2) if analyzed else 0
        for name, count in sentiments.items()
    }

    source_summary = [
        {"source": source, "count": count}
        for source, count in sources.most_common()
    ]

    return {
        "total_reviews": total,
        "analyzed_reviews": analyzed,
        "unanalyzed_reviews": total - analyzed,
        "sentiment": {
            "positive": sentiments["positive"],
            "negative": sentiments["negative"],
            "neutral": sentiments["neutral"]
        },
        "sentiment_percentages": {
            "positive": sentiment_percentages.get("positive", 0),
            "negative": sentiment_percentages.get("negative", 0),
            "neutral": sentiment_percentages.get("neutral", 0)
        },
        "average_rating": round(
            sum(ratings) / len(ratings), 2
        ) if ratings else None,
        "ratings_available": len(ratings),
        "source_summary": source_summary
    }


@router.get("/export")
def export_reviews_report():
    reviews = list(
        reviews_collection.find().sort("created_at", -1)
    )

    output = StringIO()
    writer = csv.writer(output)

    writer.writerow([
        "Review ID",
        "Product Name",
        "Review",
        "Sentiment",
        "Rating",
        "Source",
        "Created At"
    ])

    for review in reviews:
        created_at = review.get("created_at", "")

        if isinstance(created_at, datetime):
            created_at = created_at.isoformat()

        writer.writerow([
            str(review.get("_id", "")),
            review.get("product_name", "General Review"),
            review.get("text", ""),
            review.get("sentiment", "unanalyzed"),
            review.get("rating", ""),
            review.get("source", "unknown"),
            created_at
        ])

    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition":
                'attachment; filename="reviewsense_report.csv"'
        }
    )
