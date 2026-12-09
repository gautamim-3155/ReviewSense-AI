
from pathlib import Path

import joblib
import pandas as pd

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline


# Find the dataset and model paths
ML_DIR = Path(__file__).resolve().parent
DATASET_PATH = ML_DIR / "reviews_dataset.csv"
MODEL_PATH = ML_DIR / "sentiment_model.joblib"


def train_model():
    print("Loading training dataset...")

    data = pd.read_csv(DATASET_PATH)

    # Basic dataset validation
    required_columns = {"text", "sentiment"}

    if not required_columns.issubset(data.columns):
        raise ValueError(
            "Dataset must contain 'text' and 'sentiment' columns."
        )

    data = data.dropna(subset=["text", "sentiment"])
    data["text"] = data["text"].astype(str).str.strip()
    data["sentiment"] = data["sentiment"].astype(str).str.lower().str.strip()
    data = data[data["text"] != ""]

    print("\nDataset distribution:")
    print(data["sentiment"].value_counts())

    # Separate input text and target labels
    X = data["text"]
    y = data["sentiment"]

    if y.nunique() < 2:
        raise ValueError("At least two sentiment classes are required.")

    # Split data into training and testing sets
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.25,
        random_state=42,
        stratify=y
    )

    # Create the ML pipeline
    model = Pipeline([
        (
            "tfidf",
            TfidfVectorizer(
                lowercase=True,
                stop_words="english",
                ngram_range=(1, 2),
                max_features=5000
            )
        ),
        (
            "classifier",
            LogisticRegression(
                max_iter=1000,
                class_weight="balanced"
            )
        )
    ])

    print("\nTraining sentiment model...")
    model.fit(X_train, y_train)

    # Evaluate on held-out data
    predictions = model.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)

    print("\nModel evaluation")
    print("----------------")
    print(f"Test accuracy: {accuracy:.2%}")
    print("\nClassification report:")
    print(
        classification_report(
            y_test,
            predictions,
            zero_division=0
        )
    )

    # Save the complete pipeline
    joblib.dump(model, MODEL_PATH)

    print(f"\nModel saved successfully at: {MODEL_PATH}")


if __name__ == "__main__":
    train_model()
