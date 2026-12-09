
import { useState } from "react";
import { Brain, Search, AlertCircle, CheckCircle } from "lucide-react";
import API from "../services/api";

function AspectAnalysis() {
  const [reviewText, setReviewText] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analyzed, setAnalyzed] = useState(false);

  const handleAnalyze = async (event) => {
    event.preventDefault();

    if (reviewText.trim().length < 3) {
      setError("Please enter a review with at least 3 characters.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setAnalyzed(false);

      const response = await API.post("/analyze-aspects", {
        text: reviewText,
      });

      setResults(response.data.aspects || []);
      setAnalyzed(true);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Could not analyze the review. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const sentimentClass = (sentiment) => {
    return `sentiment-badge ${sentiment}`;
  };

  return (
    <div className="page-content">
      <div className="panel">
        <div className="section-heading">
          <div>
            <h2 className="panel-title">Aspect-Based Sentiment Analysis</h2>
            <p className="stat-note">
              Discover what customers like or dislike about specific features.
            </p>
          </div>
          <Brain size={28} />
        </div>

        <form onSubmit={handleAnalyze}>
          <label className="form-label">Customer Review</label>

          <textarea
            className="review-textarea"
            placeholder="Example: The camera is amazing, but the battery drains quickly..."
            value={reviewText}
            onChange={(event) => setReviewText(event.target.value)}
            rows={6}
            maxLength={5000}
          />

          <div className="form-footer">
            <span className="stat-note">
              {reviewText.length}/5000 characters
            </span>

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              <Search size={17} />
              {loading ? "Analyzing..." : "Analyze Aspects"}
            </button>
          </div>
        </form>

        {error && (
          <div className="error-message">
            <AlertCircle size={18} />
            {error}
          </div>
        )}
      </div>

      {analyzed && (
        <div className="panel aspect-results">
          <div className="section-heading">
            <div>
              <h2 className="panel-title">Analysis Results</h2>
              <p className="stat-note">
                {results.length} aspect(s) detected in this review.
              </p>
            </div>
            <CheckCircle size={24} />
          </div>

          {results.length === 0 ? (
            <p className="stat-note">
              No recognized aspects were found. Try mentioning features such
              as camera, battery, display, performance, or price.
            </p>
          ) : (
            <div className="aspect-list">
              {results.map((item, index) => (
                <div className="aspect-item" key={`${item.aspect}-${index}`}>
                  <div className="aspect-item-header">
                    <h3>{item.aspect.replaceAll("_", " ")}</h3>
                    <span className={sentimentClass(item.sentiment)}>
                      {item.sentiment}
                    </span>
                  </div>

                  <p className="stat-note">
                    Evidence: "{item.evidence}"
                  </p>
                </div>
              ))}
            </div>
          )}

          <p className="analysis-disclaimer">
            Experimental rule-based analysis. Results may not always reflect
            the sentiment of each individual aspect accurately.
          </p>
        </div>
      )}
    </div>
  );
}

export default AspectAnalysis;
