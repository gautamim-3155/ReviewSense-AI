
import { useEffect, useState } from "react";
import {
  FileBarChart,
  Download,
  RefreshCw,
  MessageSquare,
  Star,
  Brain,
  AlertCircle
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";
import API from "../services/api";

const SENTIMENT_COLORS = {
  positive: "#35C9B0",
  negative: "#E05252",
  neutral: "#E5A12B"
};

function Reports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/reports/summary");
      setReport(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Could not load report data. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleExport = async () => {
    try {
      setExporting(true);
      setError("");

      const response = await API.get("/reports/export", {
        responseType: "blob"
      });

      const blob = new Blob(
        [response.data],
        { type: "text/csv;charset=utf-8;" }
      );

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "reviewsense_report.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Could not download the report."
      );
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-content">
        <p>Loading your reports...</p>
      </div>
    );
  }

  const sentimentData = report
    ? [
        {
          name: "Positive",
          value: report.sentiment.positive,
          color: SENTIMENT_COLORS.positive
        },
        {
          name: "Negative",
          value: report.sentiment.negative,
          color: SENTIMENT_COLORS.negative
        },
        {
          name: "Neutral",
          value: report.sentiment.neutral,
          color: SENTIMENT_COLORS.neutral
        }
      ]
    : [];

  return (
    <div className="page-content reports-page">
      <div className="section-heading">
        <div>
          <h2>Reports & Insights</h2>
          <p>
            An overview of customer feedback stored in ReviewSense AI.
          </p>
        </div>

        <div className="report-actions">
          <button
            className="comparison-refresh"
            onClick={fetchReport}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="bulk-upload-button report-download-button"
            onClick={handleExport}
            disabled={exporting || !report?.total_reviews}
          >
            <Download size={17} />
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {!report ? (
        <div className="report-empty">
          No report data is available.
        </div>
      ) : (
        <>
          <div className="report-stat-grid">
            <ReportStat
              title="Total Reviews"
              value={report.total_reviews}
              note="All stored reviews"
              icon={<MessageSquare size={20} />}
            />

            <ReportStat
              title="Analyzed Reviews"
              value={report.analyzed_reviews}
              note="Reviews with sentiment"
              icon={<Brain size={20} />}
            />

            <ReportStat
              title="Average Rating"
              value={
                report.average_rating !== null
                  ? `${report.average_rating}/5`
                  : "N/A"
              }
              note={`${report.ratings_available} ratings available`}
              icon={<Star size={20} />}
            />

            <ReportStat
              title="Unanalyzed Reviews"
              value={report.unanalyzed_reviews}
              note="Without a sentiment result"
              icon={<FileBarChart size={20} />}
            />
          </div>

          <div className="report-chart-grid">
            <div className="report-chart-card">
              <h3>Sentiment Distribution</h3>
              <p>Breakdown of analyzed customer reviews.</p>

              {report.analyzed_reviews === 0 ? (
                <div className="report-empty">
                  No analyzed reviews yet.
                </div>
              ) : (
                <>
                  <div className="report-pie-chart">
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie
                          data={sentimentData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={95}
                          paddingAngle={3}
                        >
                          {sentimentData.map((item) => (
                            <Cell
                              key={item.name}
                              fill={item.color}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="report-legend">
                    {sentimentData.map((item) => (
                      <div key={item.name}>
                        <span>
                          <i style={{ background: item.color }} />
                          {item.name}
                        </span>
                        <strong>
                          {item.value} (
                          {report.sentiment_percentages[item.name.toLowerCase()]}%
                          )
                        </strong>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="report-chart-card">
              <h3>Reviews by Platform</h3>
              <p>Where your customer feedback comes from.</p>

              {report.source_summary.length === 0 ? (
                <div className="report-empty">
                  No platform data available.
                </div>
              ) : (
                <div className="report-platform-chart">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={report.source_summary}
                      layout="vertical"
                      margin={{ left: 15, right: 15 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        horizontal={false}
                      />
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis
                        type="category"
                        dataKey="source"
                        width={95}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip />
                      <Bar
                        dataKey="count"
                        name="Reviews"
                        fill="#7868F6"
                        radius={[0, 5, 5, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          <div className="report-summary-card">
            <div>
              <FileBarChart size={22} />
              <h3>Report Summary</h3>
            </div>

            <p>
              ReviewSense AI has stored{" "}
              <strong>{report.total_reviews}</strong> customer reviews.
              Sentiment analysis has been completed for{" "}
              <strong>{report.analyzed_reviews}</strong> reviews.
              {report.average_rating !== null
                ? ` The average customer rating is ${report.average_rating} out of 5.`
                : " No customer ratings are available yet."}
            </p>

            <p className="report-summary-note">
              These figures are calculated from the reviews currently
              stored in your database. Sentiment predictions are
              experimental and should be interpreted accordingly.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

function ReportStat({ title, value, note, icon }) {
  return (
    <div className="report-stat-card">
      <div className="report-stat-top">
        <span>{title}</span>
        {icon}
      </div>
      <h2>{value}</h2>
      <p>{note}</p>
    </div>
  );
}

export default Reports;
