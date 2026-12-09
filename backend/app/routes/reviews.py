
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Query

from app.models.review import ReviewCreate
from app.database import reviews_collection
from app.services.sentiment_service import predict_sentiment

router = APIRouter(prefix="/api/reviews", tags=["Reviews"])


@router.post("/")
def create_review(review: ReviewCreate):
    review_data = review.model_dump()

    # Automatically analyze the review
    try:
        analysis = predict_sentiment(review.text)

        review_data["sentiment"] = analysis["sentiment"]
        review_data["sentiment_confidence"] = analysis["confidence"]
        review_data["model_status"] = analysis["model_status"]

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"Could not analyze review sentiment: {str(error)}"
        )

    # Add creation timestamp
    review_data["created_at"] = datetime.now(timezone.utc)

    # Save review and sentiment in MongoDB
    result = reviews_collection.insert_one(review_data)

    return {
        "message": "Review saved and analyzed successfully!",
        "review_id": str(result.inserted_id),
        "review": {
            **review_data,
            "_id": str(result.inserted_id),
            "created_at": review_data["created_at"].isoformat()
        }
    }


@router.get("/")
def get_reviews(limit: int = Query(default=100, ge=1, le=500)):
    reviews = list(
        reviews_collection.find()
        .sort("created_at", -1)
        .limit(limit)
    )

    for review in reviews:
        review["_id"] = str(review["_id"])

        if isinstance(review.get("created_at"), datetime):
            review["created_at"] = review["created_at"].isoformat()

    return {
        "total": len(reviews),
        "reviews": reviews
    }


@router.get("/{review_id}")
def get_review(review_id: str):
    if not ObjectId.is_valid(review_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid review ID"
        )

    review = reviews_collection.find_one(
        {"_id": ObjectId(review_id)}
    )

    if not review:
        raise HTTPException(
            status_code=404,
            detail="Review not found"
        )

    review["_id"] = str(review["_id"])

    if isinstance(review.get("created_at"), datetime):
        review["created_at"] = review["created_at"].isoformat()

    return review
