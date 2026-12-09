
import { useEffect, useState } from "react";
import {
  GitCompareArrows,
  Star,
  TrendingUp,
  TrendingDown,
  Minus,
  Trophy,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import API from "../services/api";

function Comparison() {
  const [products, setProducts] = useState([]);
  const [productA, setProductA] = useState("");
  const [productB, setProductB] = useState("");
  const [comparison, setComparison] = useState(null);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingComparison, setLoadingComparison] = useState(false);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      setError("");

      const response = await API.get("/comparison/products");
      const availableProducts = response.data.products || [];

      setProducts(availableProducts);

      if (availableProducts.length >= 2) {
        setProductA((current) =>
          availableProducts.includes(current)
            ? current
            : availableProducts[0]
        );

        setProductB((current) =>
          availableProducts.includes(current) &&
          current !== availableProducts[0]
            ? current
            : availableProducts[1]
        );
      } else {
        setProductA(availableProducts[0] || "");
        setProductB("");
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Could not load products. Please check the backend."
      );
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleCompare = async () => {
    if (!productA || !productB) {
      setError("Please select two products.");
      return;
    }

    if (productA === productB) {
      setError("Please select two different products.");
      return;
    }

    try {
      setLoadingComparison(true);
      setError("");
      setComparison(null);

      const response = await API.get("/comparison/compare", {
        params: {
          product_a: productA,
          product_b: productB
        }
      });

      setComparison(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Could not compare these products."
      );
    } finally {
      setLoadingComparison(false);
    }
  };


const chartData = comparison
  ? [
      {
        name: "Positive",
        [comparison.product_a.product_name]:
          comparison.product_a.sentiment_percentages.positive,
        [comparison.product_b.product_name]:
          comparison.product_b.sentiment_percentages.positive
      },
      {
        name: "Negative",
        [comparison.product_a.product_name]:
          comparison.product_a.sentiment_percentages.negative,
        [comparison.product_b.product_name]:
          comparison.product_b.sentiment_percentages.negative
      },
      {
        name: "Neutral",
        [comparison.product_a.product_name]:
          comparison.product_a.sentiment_percentages.neutral,
        [comparison.product_b.product_name]:
          comparison.product_b.sentiment_percentages.neutral
      }
    ]
  : [];

  return (
    <div className="page-content comparison-page">
      <div className="section-heading">
        <div>
          <h2>Product Comparison</h2>
          <p>
            Compare customer experiences and sentiment across products.
          </p>
        </div>

        <button
          className="comparison-refresh"
          onClick={fetchProducts}
          disabled={loadingProducts}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="comparison-selector-card">
        <div className="comparison-selector-heading">
          <GitCompareArrows size={22} />
          <div>
            <h3>Choose products to compare</h3>
            <p>Select two products with existing customer reviews.</p>
          </div>
        </div>

        {loadingProducts ? (
          <p>Loading available products...</p>
        ) : products.length < 2 ? (
          <div className="comparison-empty">
            <AlertCircle size={22} />
            <div>
              <strong>Not enough products to compare</strong>
              <p>
                Add reviews for at least two different products.
                You currently have {products.length} available.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="comparison-selectors">
              <div className="comparison-select-group">
                <label htmlFor="product-a">Product A</label>
                <select
                  id="product-a"
                  value={productA}
                  onChange={(event) => {
                    setProductA(event.target.value);
                    setComparison(null);
                    setError("");
                  }}
                >
                  {products.map((product) => (
                    <option key={product} value={product}>
                      {product}
                    </option>
                  ))}
                </select>
              </div>

              <div className="comparison-vs">VS</div>

              <div className="comparison-select-group">
                <label htmlFor="product-b">Product B</label>
                <select
                  id="product-b"
                  value={productB}
                  onChange={(event) => {
                    setProductB(event.target.value);
                    setComparison(null);
                    setError("");
                  }}
                >
                  {products.map((product) => (
                    <option key={product} value={product}>
                      {product}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              className="bulk-upload-button comparison-button"
              onClick={handleCompare}
              disabled={
                loadingComparison ||
                !productA ||
                !productB ||
                productA === productB
              }
            >
              {loadingComparison
                ? "Comparing Products..."
                : "Compare Products"}
            </button>
          </>
        )}
      </div>

      {error && (
        <div className="error-message">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {comparison && (
        <>
          <div className="comparison-winner">
            <div className="winner-icon">
              <Trophy size={24} />
            </div>
            <div>
              <p>Better sentiment score</p>
              <h3>
                {comparison.comparison.winner || "It's a tie"}
              </h3>
              <span>
                Based on positive percentage minus negative percentage.
                This is not an overall product-quality verdict.
              </span>
            </div>
          </div>

          <div className="comparison-product-grid">
            <ProductSummary
              data={comparison.product_a}
              winner={
                comparison.comparison.winner ===
                comparison.product_a.product_name
              }
            />
            <ProductSummary
              data={comparison.product_b}
              winner={
                comparison.comparison.winner ===
                comparison.product_b.product_name
              }
            />
          </div>

          <div className="comparison-chart-card">
            <h3>Sentiment Comparison</h3>
            <p>Percentage of analyzed reviews in each sentiment category.</p>

            <div className="comparison-chart">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                 <Tooltip
                   cursor={{ fill: "rgba(120, 104, 246, 0.12)" }}
                   formatter={(value, name) => [`${value}%`, name]}
                  />
                  <Legend />
                  <Bar
                    dataKey={comparison.product_a.product_name}
                    fill="#7868F6"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey={comparison.product_b.product_name}
                    fill="#35C9B0"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="comparison-aspects-grid">
            <AspectPanel
              title={comparison.product_a.product_name}
              aspects={comparison.product_a.aspects}
            />
            <AspectPanel
              title={comparison.product_b.product_name}
              aspects={comparison.product_b.aspects}
            />
          </div>
        </>
      )}
    </div>
  );
}

function ProductSummary({ data, winner }) {
  return (
    <div className="comparison-product-card">
      <div className="comparison-product-heading">
        <h3>{data.product_name}</h3>
        {winner && (
          <span className="comparison-winner-tag">
            <Trophy size={14} /> Higher score
          </span>
        )}
      </div>

      <div className="comparison-main-stats">
        <div>
          <span>Total Reviews</span>
          <strong>{data.total_reviews}</strong>
        </div>
        <div>
          <span>Average Rating</span>
          <strong>
            {data.average_rating !== null
              ? `${data.average_rating} / 5`
              : "N/A"}
            {data.average_rating !== null && (
              <Star size={15} className="rating-star" />
            )}
          </strong>
        </div>
      </div>

      <p className="comparison-small-note">
        {data.ratings_available} reviews contain a rating.
      </p>

      <div className="comparison-sentiment-list">
        <SentimentRow
          label="Positive"
          value={data.sentiment.positive}
          percentage={data.sentiment_percentages.positive}
          type="positive"
          icon={<TrendingUp size={16} />}
        />
        <SentimentRow
          label="Negative"
          value={data.sentiment.negative}
          percentage={data.sentiment_percentages.negative}
          type="negative"
          icon={<TrendingDown size={16} />}
        />
        <SentimentRow
          label="Neutral"
          value={data.sentiment.neutral}
          percentage={data.sentiment_percentages.neutral}
          type="neutral"
          icon={<Minus size={16} />}
        />
      </div>
    </div>
  );
}

function SentimentRow({ label, value, percentage, type, icon }) {
  return (
    <div className="comparison-sentiment-row">
      <div className="comparison-sentiment-label">
        <span className={`sentiment-icon ${type}`}>{icon}</span>
        <span>{label}</span>
      </div>
      <div className="comparison-progress-track">
        <div
          className={`comparison-progress-fill ${type}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <strong>{percentage}%</strong>
      <span className="comparison-count">({value})</span>
    </div>
  );
}

function AspectPanel({ title, aspects }) {
  return (
    <div className="comparison-aspect-card">
      <h3>Aspect Analysis</h3>
      <p>{title}</p>

      {!aspects || aspects.length === 0 ? (
        <p className="comparison-no-data">
          No recognizable aspects found in these reviews.
        </p>
      ) : (
        <div className="comparison-aspect-list">
          {aspects.map((aspect) => (
            <div className="comparison-aspect-item" key={aspect.aspect}>
              <div>
                <strong>{aspect.aspect.replaceAll("_", " ")}</strong>
                <span>{aspect.total_mentions} mentions</span>
              </div>

              <div className="aspect-counts">
                <span className="positive-text">
                  +{aspect.positive}
                </span>
                <span className="negative-text">
                  -{aspect.negative}
                </span>
                <span className="neutral-text">
                  {aspect.neutral} neutral
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Comparison;
