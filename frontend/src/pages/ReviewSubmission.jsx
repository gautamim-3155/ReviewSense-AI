
import { useState } from "react";
import {
  Send,
  Star,
  CheckCircle,
  AlertCircle,
  Brain
} from "lucide-react";

import API from "../services/api";

function ReviewSubmission() {
  const [formData, setFormData] = useState({
    text: "",
    source: "manual",
    rating: 5,
    product_name: ""
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleRating = (rating) => {
    setFormData((previous) => ({
      ...previous,
      rating
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage(null);
    setAnalysis(null);

    try {
      const payload = {
        ...formData,
        rating: Number(formData.rating)
      };

      const response = await API.post("/reviews/", payload);

      setMessage({
        type: "success",
        text: "Review saved and analyzed successfully!"
      });

      setAnalysis(response.data.review);

      setFormData({
        text: "",
        source: "manual",
        rating: 5,
        product_name: ""
      });

    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.detail ||
          "Something went wrong. Please try again."
      });
    } finally {
      setLoading(false);
    }
  };

  const sentimentLabel = (sentiment) => {
    if (!sentiment) return "Unavailable";

    return sentiment.charAt(0).toUpperCase() + sentiment.slice(1);
  };

  return (
    <div className="panel submission-panel">
      <div className="submission-heading">
        <h2 className="panel-title">Submit Customer Review</h2>
        <p className="stat-note">
          Add a review and let AI automatically analyze its sentiment.
        </p>
      </div>

      {message && (
        <div
          className={`form-message ${
            message.type === "success"
              ? "success-message"
              : "error-message"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="product_name">
            Product / Business Name
          </label>

          <input
            id="product_name"
            className="form-input"
            type="text"
            name="product_name"
            placeholder="e.g. Samsung Galaxy S24"
            value={formData.product_name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="source">
            Review Source
          </label>

          <select
            id="source"
            className="form-input"
            name="source"
            value={formData.source}
            onChange={handleChange}
          >
            <option value="manual">Manual Entry</option>
            <option value="amazon">Amazon</option>
            <option value="flipkart">Flipkart</option>
            <option value="google_play">Google Play</option>
            <option value="google_maps">Google Maps</option>
            <option value="yelp">Yelp</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">
            Customer Rating
          </label>

          <div className="star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="star-button"
                onClick={() => handleRating(star)}
                aria-label={`Rate ${star} out of 5`}
                aria-pressed={formData.rating === star}
              >
                <Star
                  size={30}
                  fill={
                    star <= formData.rating
                      ? "#E5A12B"
                      : "transparent"
                  }
                  color={
                    star <= formData.rating
                      ? "#E5A12B"
                      : "var(--muted)"
                  }
                />
              </button>
            ))}

            <span className="rating-label">
              {formData.rating} / 5
            </span>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="text">
            Customer Review
          </label>

          <textarea
            id="text"
            className="form-input"
            name="text"
            rows="6"
            minLength="3"
            maxLength="5000"
            placeholder="Write or paste a customer review here..."
            value={formData.text}
            onChange={handleChange}
            required
          />

          <p className="stat-note">
            {formData.text.length} / 5000 characters
          </p>
        </div>

        <button
          type="submit"
          className="submit-button"
          disabled={loading}
        >
          {loading ? (
            "Analyzing Review..."
          ) : (
            <>
              <Send size={17} />
              Submit & Analyze Review
            </>
          )}
        </button>
      </form>

      {analysis && (
        <div className="sentiment-result">
          <div className="sentiment-result-heading">
            <Brain size={21} />
            <h3>AI Sentiment Analysis</h3>
          </div>

          <div className="sentiment-result-content">
            <span className="stat-note">
              Predicted Sentiment
            </span>

            <span
              className={`sentiment-badge ${analysis.sentiment}`}
            >
              {sentimentLabel(analysis.sentiment)}
            </span>

            <p className="stat-note">
              Experimental model prediction — verify against the
              original review before making business decisions.
            </p>

            {analysis.sentiment_confidence && (
              <div className="confidence-list">
                <h4>Model probability scores</h4>

                {Object.entries(
                  analysis.sentiment_confidence
                ).map(([label, probability]) => (
                  <div className="confidence-row" key={label}>
                    <span>{sentimentLabel(label)}</span>

                    <strong>
                      {(probability * 100).toFixed(1)}%
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ReviewSubmission;
