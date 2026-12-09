from app.routes.reports import router as reports_router
from app.routes.comparison import router as comparison_router
from app.routes.bulk_reviews import router as bulk_reviews_router
from app.services.aspect_service import analyze_aspects
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.routes.reviews import router as reviews_router
from app.services.sentiment_service import predict_sentiment


app = FastAPI(
    title="ReviewSense AI",
    description="AI-powered Customer Review Intelligence Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(reviews_router)
app.include_router(bulk_reviews_router)
app.include_router(comparison_router)
app.include_router(reports_router)

class SentimentRequest(BaseModel):
    text: str = Field(..., min_length=3, max_length=5000)


@app.get("/")
def home():
    return {
        "message": "Welcome to ReviewSense AI API!",
        "status": "running"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "ReviewSense AI"
    }


@app.post("/api/analyze-sentiment")
def analyze_sentiment(request: SentimentRequest):
    try:
        return predict_sentiment(request.text)

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Sentiment analysis failed: {str(error)}"
        )
@app.post("/api/analyze-aspects")
def analyze_review_aspects(request: SentimentRequest):
    try:
        results = analyze_aspects(request.text)

        return {
            "total_aspects_found": len(results),
            "aspects": results,
            "analysis_status": "experimental_rule_based"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Aspect analysis failed: {str(error)}"
        )