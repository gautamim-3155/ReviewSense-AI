
import { useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Meh,
  Star,
  RefreshCw
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import API from "../services/api";
import StatCard from "../components/StatCard";

const SENTIMENT_COLORS = {
  positive: "#35C9B0",
  neutral: "#E5A12B",
  negative: "#E05252"
};

function Dashboard() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/reviews/");
      setReviews(response.data.reviews || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const stats = useMemo(() => {
    const positive = reviews.filter(
      (review) => review.sentiment === "positive"
    ).length;

    const negative = reviews.filter(
      (review) => review.sentiment === "negative"
    ).length;

    const neutral = reviews.filter(
      (review) => review.sentiment === "neutral"
    ).length;

    const ratedReviews = reviews.filter(
      (review) =>
        review.rating !== null &&
        review.rating !== undefined &&
        !Number.isNaN(Number(review.rating))
    );

    const averageRating = ratedReviews.length
      ? ratedReviews.reduce(
          (sum, review) => sum + Number(review.rating),
          0
        ) / ratedReviews.length
      : null;

    return {
      total: reviews.length,
      positive,
      negative,
      neutral,
      unanalyzed: reviews.length - positive - negative - neutral,
      averageRating
    };
  }, [reviews]);

  const sentimentData = [
    { name: "Positive", value: stats.positive },
    { name: "Neutral", value: stats.neutral },
    { name: "Negative", value: stats.negative }
  ].filter((item) => item.value > 0);

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const renderSentiment = (sentiment) => {
    if (!sentiment) {
      return <span className="sentiment-badge unanalyzed">Not analyzed</span>;
    }

    return (
      <span className={`sentiment-badge ${sentiment}`}>
        {sentiment}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="panel dashboard-status">
        Loading dashboard analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel dashboard-status">
        <p>{error}</p>
        <button className="refresh-button" onClick={fetchReviews}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-toolbar">
        <p className="stat-note">
          Live insights from your stored customer reviews.
        </p>

        <button
          className="refresh-button"
          onClick={fetchReviews}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Reviews"
          value={stats.total}
          note="Reviews collected"
          type=""
        />

        <StatCard
          title="Positive Reviews"
          value={stats.positive}
          note="AI classified positive"
          type="positive"
        />

        <StatCard
          title="Negative Reviews"
          value={stats.negative}
          note="AI classified negative"
          type="negative"
        />

        <StatCard
          title="Average Rating"
          value={
            stats.averageRating === null
              ? "—"
              : `${stats.averageRating.toFixed(1)} / 5`
          }
          note="Based on submitted ratings"
          type=""
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel sentiment-panel">
          <h2 className="panel-title">Sentiment Distribution</h2>

          {sentimentData.length === 0 ? (
            <div className="chart-empty">
              <Meh size={34} />
              <p>No AI sentiment results available yet.</p>
            </div>
          ) : (
            <>
              <div className="sentiment-chart">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={sentimentData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={4}
                    >
                      {sentimentData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={SENTIMENT_COLORS[entry.name.toLowerCase()]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value, name) => [value, name]}
                      contentStyle={{
                        background: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        color: "var(--text)"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="sentiment-legend">
                {sentimentData.map((item) => (
                  <div className="legend-item" key={item.name}>
                    <span
                      className="legend-dot"
                      style={{
                        background:
                          SENTIMENT_COLORS[item.name.toLowerCase()]
                      }}
                    />
                    <span>{item.name}</span>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </>
          )}

          <p className="stat-note">
            {stats.unanalyzed} reviews have no sentiment prediction.
          </p>
        </section>

        <section className="panel sentiment-summary">
          <h2 className="panel-title">AI Sentiment Summary</h2>

          <div className="sentiment-summary-item">
            <div className="summary-icon positive-icon">
              <ThumbsUp size={19} />
            </div>
            <div>
              <strong>{stats.positive} Positive</strong>
              <p>Positive customer feedback</p>
            </div>
          </div>

          <div className="sentiment-summary-item">
            <div className="summary-icon neutral-icon">
              <Meh size={19} />
            </div>
            <div>
              <strong>{stats.neutral} Neutral</strong>
              <p>Mixed or neutral feedback</p>
            </div>
          </div>

          <div className="sentiment-summary-item">
            <div className="summary-icon negative-icon">
              <ThumbsDown size={19} />
            </div>
            <div>
              <strong>{stats.negative} Negative</strong>
              <p>Negative customer feedback</p>
            </div>
          </div>
        </section>
      </div>

      <section className="panel recent-reviews-panel">
        <div className="recent-reviews-heading">
          <h2 className="panel-title">Recent Customer Reviews</h2>
          <span className="stat-note">
            Latest {Math.min(reviews.length, 5)} reviews
          </span>
        </div>

        {reviews.length === 0 ? (
          <div className="chart-empty">
            <MessageSquare size={34} />
            <p>No reviews have been submitted yet.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product / Business</th>
                  <th>Review</th>
                  <th>Sentiment</th>
                  <th>Rating</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {reviews.slice(0, 5).map((review) => (
                  <tr key={review._id}>
                    <td>
                      {review.product_name || "Unnamed"}
                    </td>

                    <td className="review-preview">
                      {review.text}
                    </td>

                    <td>
                      {renderSentiment(review.sentiment)}
                    </td>

                    <td>
                      <span className="dashboard-rating">
                        <Star size={14} fill="#E5A12B" color="#E5A12B" />
                        {review.rating ?? "—"}
                      </span>
                    </td>

                    <td>{formatDate(review.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
