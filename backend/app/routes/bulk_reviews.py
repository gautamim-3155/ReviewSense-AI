
import json
from datetime import datetime, timezone
from io import BytesIO
from pathlib import Path

import pandas as pd
from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.database import reviews_collection
from app.services.sentiment_service import predict_sentiment

router = APIRouter(
    prefix="/api/bulk-reviews",
    tags=["Bulk Review Analysis"]
)

MAX_FILE_SIZE = 5 * 1024 * 1024
MAX_ROWS = 5000

SUPPORTED_EXTENSIONS = {".csv", ".txt", ".json", ".xlsx"}


def extract_reviews(filename, content):
    extension = Path(filename).suffix.lower()

    if extension not in SUPPORTED_EXTENSIONS:
        raise ValueError(
            f"{filename}: Unsupported file type. Use CSV, TXT, JSON, or XLSX."
        )

    if extension == ".txt":
        text = content.decode("utf-8-sig")
        return [
            {"review": line.strip()}
            for line in text.splitlines()
            if line.strip()
        ]

    if extension == ".json":
        data = json.loads(content.decode("utf-8-sig"))

        if isinstance(data, dict):
            data = data.get("reviews", [])

        if not isinstance(data, list):
            raise ValueError(
                f"{filename}: JSON must contain a list of reviews "
                "or an object with a 'reviews' list."
            )

        rows = []
        for item in data:
            if isinstance(item, str):
                rows.append({"review": item})
            elif isinstance(item, dict):
                rows.append(item)

        return rows

    if extension == ".csv":
        dataframe = pd.read_csv(BytesIO(content))
    else:
        dataframe = pd.read_excel(
            BytesIO(content),
            engine="openpyxl"
        )

    dataframe.columns = [
        str(column).strip().lower()
        for column in dataframe.columns
    ]

    review_column = next(
        (
            column for column in ("review", "text")
            if column in dataframe.columns
        ),
        None
    )

    if not review_column:
        raise ValueError(
            f"{filename}: Could not find a review column. "
            "Name it 'review' or 'text'."
        )

    dataframe = dataframe.rename(
        columns={review_column: "review"}
    )

    return dataframe.to_dict(orient="records")


def clean_optional_value(value):
    if value is None:
        return ""

    try:
        if pd.isna(value):
            return ""
    except (TypeError, ValueError):
        pass

    return str(value).strip()


@router.post("/upload")
async def upload_reviews(
    files: list[UploadFile] = File(...),
    product_name: str = Form(default="")
):
    if not files:
        raise HTTPException(
            status_code=400,
            detail="Please select at least one file."
        )

    default_product_name = product_name.strip()

    all_rows = []
    file_names = []

    for file in files:
        filename = file.filename or "unnamed"
        content = await file.read()

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail=f"{filename}: File size must not exceed 5 MB."
            )

        if not content:
            raise HTTPException(
                status_code=400,
                detail=f"{filename}: The file is empty."
            )

        try:
            rows = extract_reviews(filename, content)
        except Exception as error:
            raise HTTPException(
                status_code=400,
                detail=str(error)
            )

        all_rows.extend(rows)
        file_names.append(filename)

        if len(all_rows) > MAX_ROWS:
            raise HTTPException(
                status_code=400,
                detail=f"Maximum limit is {MAX_ROWS} reviews per upload."
            )

    analyzed_reviews = []
    failed_reviews = 0

    for row in all_rows:
        review_text = row.get("review", row.get("text", ""))

        if not isinstance(review_text, str):
            review_text = clean_optional_value(review_text)

        review_text = review_text.strip()

        if len(review_text) < 3 or len(review_text) > 5000:
            continue

        try:
            analysis = predict_sentiment(review_text)

            review_data = {
                "text": review_text,
                "source": "manual",
                "sentiment": analysis["sentiment"],
                "sentiment_confidence": analysis["confidence"],
                "model_status": analysis["model_status"],
                "created_at": datetime.now(timezone.utc),
                "upload_type": "bulk_file"
            }

            # Preserve the row's product name.
            # Use the default name only when the row has no name.
            row_product_name = clean_optional_value(
                row.get("product_name")
            )

            final_product_name = (
                row_product_name or default_product_name
            )

            if final_product_name:
                review_data["product_name"] = final_product_name

            rating = clean_optional_value(row.get("rating"))

            if rating:
                try:
                    rating = float(rating)
                    if 1 <= rating <= 5:
                        review_data["rating"] = rating
                except (ValueError, TypeError):
                    pass

            analyzed_reviews.append(review_data)

        except Exception:
            failed_reviews += 1

    if not analyzed_reviews:
        raise HTTPException(
            status_code=400,
            detail="No valid reviews could be analyzed."
        )

    result = reviews_collection.insert_many(analyzed_reviews)

    sentiment_summary = {
        "positive": sum(
            r["sentiment"] == "positive"
            for r in analyzed_reviews
        ),
        "negative": sum(
            r["sentiment"] == "negative"
            for r in analyzed_reviews
        ),
        "neutral": sum(
            r["sentiment"] == "neutral"
            for r in analyzed_reviews
        )
    }

    return {
        "message": "Bulk review analysis completed successfully!",
        "filenames": file_names,
        "default_product_name": default_product_name or None,
        "total_analyzed": len(analyzed_reviews),
        "failed": failed_reviews,
        "saved_to_database": len(result.inserted_ids),
        "sentiment_summary": sentiment_summary
    }
