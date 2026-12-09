
import { useEffect, useMemo, useState } from "react";
import { Search, Star, MessageSquare, RefreshCw } from "lucide-react";
import API from "../services/api";

function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/reviews/");
      setReviews(response.data.reviews || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Could not load reviews. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (review.product_name || "").toLowerCase().includes(searchText) ||
        (review.text || "").toLowerCase().includes(searchText);

      const matchesSource =
        sourceFilter === "all" || review.source === sourceFilter;

      return matchesSearch && matchesSource;
    });
  }, [reviews, search, sourceFilter]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const renderStars = (rating) => {
    const value = Number(rating) || 0;

    return (
      <div className="review-stars" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            fill={star <= value ? "#E5A12B" : "transparent"}
            color={star <= value ? "#E5A12B" : "var(--muted)"}
          />
        ))}
      </div>
    );
  };

  return (
    <section className="reviews-page">
      <div className="reviews-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search product or review..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={sourceFilter}
          onChange={(event) => setSourceFilter(event.target.value)}
        >
          <option value="all">All Platforms</option>
          <option value="manual">Manual</option>
          <option value="amazon">Amazon</option>
          <option value="flipkart">Flipkart</option>
          <option value="google_play">Google Play</option>
          <option value="google_maps">Google Maps</option>
          <option value="yelp">Yelp</option>
        </select>

        <button
          className="refresh-button"
          onClick={fetchReviews}
          disabled={loading}
          aria-label="Refresh reviews"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="reviews-count">
        Showing <strong>{filteredReviews.length}</strong> of{" "}
        <strong>{reviews.length}</strong> reviews
      </div>

      {loading ? (
        <div className="reviews-empty">
          Loading reviews...
        </div>
      ) : error ? (
        <div className="reviews-empty error-message">
          {error}
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="reviews-empty">
          <MessageSquare size={38} />
          <h3>No reviews found</h3>
          <p>Try changing your search or add a new customer review.</p>
        </div>
      ) : (
        <div className="reviews-list">
          {filteredReviews.map((review) => (
            <article className="review-card" key={review._id}>
              <div className="review-card-top">
                <div>
                  <h3>{review.product_name || "Unnamed Product"}</h3>
                  <span className="review-source">
                    {(review.source || "manual").replace("_", " ")}
                  </span>
                </div>

                <span className="review-date">
                  {formatDate(review.created_at)}
                </span>
              </div>

              <p className="review-text">{review.text}</p>

              <div className="review-card-bottom">
                {renderStars(review.rating)}
                <span className="review-rating">
                  {review.rating ?? "Not rated"} / 5
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Reviews;
