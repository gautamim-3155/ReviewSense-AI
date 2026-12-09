
function StatCard({ title, value, note, type }) {
  return (
    <div className="stat-card">
      <p className="stat-title">{title}</p>

      <h2 className={`stat-value ${type || ""}`}>
        {value}
      </h2>

      <p className="stat-note">{note}</p>
    </div>
  );
}

export default StatCard;