
from pydantic import BaseModel, Field
from typing import Literal, Optional


class ReviewCreate(BaseModel):
    text: str = Field(
        ...,
        min_length=3,
        max_length=5000,
        description="Customer review text"
    )

    source: Literal[
        "amazon",
        "flipkart",
        "google_play",
        "google_maps",
        "yelp",
        "manual"
    ] = "manual"

    rating: Optional[float] = Field(
        default=None,
        ge=1,
        le=5,
        description="Customer rating between 1 and 5"
    )

    product_name: Optional[str] = None
