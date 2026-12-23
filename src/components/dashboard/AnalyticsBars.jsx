export function AnalyticsBars({ metrics, periodLabel }) {
  const barTotal = Math.max(1, metrics.completed + metrics.active + metrics.pending);
  const completedWidth = Math.round((metrics.completed / barTotal) * 100);
  const activeWidth = Math.round((metrics.active / barTotal) * 100);
  const pendingWidth = Math.max(4, Math.round((metrics.pending / barTotal) * 100));

  return (
    <div className="dashboard-analytics">
      <section className="content-section">
        <div className="section-heading">
          <h3>Project Analytics</h3>
          <span className="section-subtitle" id="dashAnalyticsSubtitle">
            {periodLabel} overview
          </span>
        </div>

        <div className="analytics-summary">
          <div className="analytics-item">
            <span>Completed</span>
            <strong id="dashBarCompletedCount">{metrics.completed}</strong>
            <div className="analytics-bar">
              <div className="bar-completed" style={{ width: `${completedWidth}%` }} />
            </div>
          </div>

          <div className="analytics-item">
            <span>In Progress</span>
            <strong id="dashBarProgressCount">{metrics.active}</strong>
            <div className="analytics-bar">
              <div className="bar-progress" style={{ width: `${activeWidth}%` }} />
            </div>
          </div>

          <div className="analytics-item">
            <span>Pending</span>
            <strong id="dashBarPendingCount">{metrics.pending}</strong>
            <div className="analytics-bar">
              <div className="bar-pending" style={{ width: `${pendingWidth}%` }} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
