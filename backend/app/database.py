import os
from pathlib import Path

from dotenv import load_dotenv
from pymongo import MongoClient

env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

MONGODB_URL = os.getenv("MONGODB_URL")
DATABASE_NAME = os.getenv("DATABASE_NAME", "reviewsense_db")

if not MONGODB_URL:
    raise ValueError("MONGODB_URL is missing from .env")

client = MongoClient(
    MONGODB_URL,
    serverSelectionTimeoutMS=5000
)

db = client[DATABASE_NAME]
reviews_collection = db["reviews"]


def check_database_connection():
    client.admin.command("ping")
    return True