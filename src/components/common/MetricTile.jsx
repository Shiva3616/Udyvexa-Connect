export function MetricTile({ label, value }) {
  return (
    <div className="perf-metric-tile">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
