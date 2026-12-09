
from pathlib import Path

import joblib


# Locate the saved ML model
MODEL_PATH = (
    Path(__file__).resolve().parents[1]
    / "ml"
    / "sentiment_model.joblib"
)

# Load the model once when the application starts
model = None


def load_sentiment_model():
    global model

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Sentiment model not found: {MODEL_PATH}"
        )

    model = joblib.load(MODEL_PATH)
    return model


def predict_sentiment(review_text: str):
    global model

    if model is None:
        load_sentiment_model()

    prediction = model.predict([review_text])[0]

    probabilities = model.predict_proba([review_text])[0]
    classes = model.classes_

    confidence = {
        str(label): round(float(probability), 4)
        for label, probability in zip(classes, probabilities)
    }

    return {
        "sentiment": str(prediction),
        "confidence": confidence,
        "model_status": "experimental"
    }
