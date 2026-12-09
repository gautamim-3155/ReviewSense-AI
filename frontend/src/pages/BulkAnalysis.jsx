
import { useState } from "react";
import {
  Upload,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
  TrendingUp,
  TrendingDown,
  Minus
} from "lucide-react";
import API from "../services/api";

const SUPPORTED_TYPES = ".csv,.txt,.json,.xlsx";

function BulkAnalysis() {
  const [files, setFiles] = useState([]);
  const [productName, setProductName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (selectedFiles) => {
    setError("");
    setResult(null);

    const incomingFiles = Array.from(selectedFiles || []);
    if (!incomingFiles.length) return;

    const allowed = [".csv", ".txt", ".json", ".xlsx"];

    for (const file of incomingFiles) {
      const extension = "." + file.name.split(".").pop().toLowerCase();

      if (!allowed.includes(extension)) {
        setError(
          `${file.name} is not supported. Use CSV, TXT, JSON, or XLSX.`
        );
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} exceeds the 5 MB file limit.`);
        return;
      }
    }

    setFiles((previous) => {
      const combined = [...previous, ...incomingFiles];

      return combined.filter(
        (file, index, array) =>
          array.findIndex(
            (item) =>
              item.name === file.name &&
              item.size === file.size &&
              item.lastModified === file.lastModified
          ) === index
      );
    });
  };

  const handleUpload = async () => {
    if (!files.length) {
      setError("Please select at least one file.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const formData = new FormData();

      files.forEach((file) => {
        formData.append("files", file);
      });

      formData.append("product_name", productName.trim());

      const response = await API.post(
        "/bulk-reviews/upload",
        formData
      );

      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Bulk analysis failed. Please check your files and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="section-heading">
        <div>
          <h2>Bulk Review Analysis</h2>
          <p>
            Upload multiple review files and analyze customer sentiment
            in bulk.
          </p>
        </div>
      </div>

      <div
        className={`upload-area ${dragging ? "dragging" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          handleFiles(event.dataTransfer.files);
        }}
      >
        <div className="upload-icon">
          <Upload size={30} />
        </div>

        <h3>Drop your files here</h3>
        <p>Or select files from your device</p>

        <label className="file-picker">
          Choose Files
          <input
            type="file"
            accept={SUPPORTED_TYPES}
            multiple
            hidden
            onChange={(event) => {
              handleFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>

        <p className="upload-hint">
          Supported: CSV, TXT, JSON, XLSX · Maximum 5 MB per file
        </p>
      </div>

      {files.length > 0 && (
        <div className="selected-file">
          <div className="selected-file-info">
            <FileSpreadsheet size={20} />
            <div>
              <strong>{files.length} file(s) selected</strong>
              <p>{files.map((file) => file.name).join(", ")}</p>
            </div>
          </div>

          <button
            className="remove-file-button"
            onClick={() => setFiles([])}
            type="button"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="product-name-input">
        <label htmlFor="bulk-product-name">
          Default Product Name <span>(Optional)</span>
        </label>

        <input
          id="bulk-product-name"
          type="text"
          placeholder="e.g. iPhone 16, Samsung Galaxy S25..."
          value={productName}
          onChange={(event) => setProductName(event.target.value)}
        />

        <p className="upload-hint">
          This name will be assigned only to reviews that don't
          already have a product name in the uploaded files.
        </p>
      </div>

      <div className="bulk-upload-actions">
        <button
          className="bulk-upload-button"
          onClick={handleUpload}
          disabled={loading || files.length === 0}
        >
          {loading ? (
            <>
              <LoaderCircle className="spin-icon" size={18} />
              Analyzing Reviews...
            </>
          ) : (
            <>
              <Upload size={18} />
              Analyze Files
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="error-message">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {result && (
        <div className="bulk-results">
          <div className="success-message">
            <CheckCircle size={20} />
            {result.message}
          </div>

          <h3>Analysis Results</h3>

          <p className="upload-hint">
            Files: {result.filenames?.join(", ")}
          </p>

          <div className="bulk-stat-grid">
            <ResultCard
              label="Reviews Analyzed"
              value={result.total_analyzed}
            />
            <ResultCard
              label="Saved to Database"
              value={result.saved_to_database}
            />
            <ResultCard
              label="Failed"
              value={result.failed}
            />
          </div>

          <h3>Sentiment Breakdown</h3>

          <div className="bulk-sentiment-grid">
            <SentimentCard
              label="Positive"
              value={result.sentiment_summary?.positive ?? 0}
              icon={<TrendingUp size={20} />}
              type="positive"
            />
            <SentimentCard
              label="Negative"
              value={result.sentiment_summary?.negative ?? 0}
              icon={<TrendingDown size={20} />}
              type="negative"
            />
            <SentimentCard
              label="Neutral"
              value={result.sentiment_summary?.neutral ?? 0}
              icon={<Minus size={20} />}
              type="neutral"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ResultCard({ label, value }) {
  return (
    <div className="bulk-stat-card">
      <p>{label}</p>
      <h2>{value}</h2>
    </div>
  );
}

function SentimentCard({ label, value, icon, type }) {
  return (
    <div className={`bulk-sentiment-card ${type}`}>
      <div className="bulk-sentiment-header">
        {icon}
        <span>{label}</span>
      </div>
      <h2>{value}</h2>
      <p>Reviews</p>
    </div>
  );
}

export default BulkAnalysis;
