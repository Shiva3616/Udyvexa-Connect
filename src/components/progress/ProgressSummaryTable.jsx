import { StatusBadge } from '@/components/common/StatusBadge';

function getBarColorClass(pct) {
  if (pct >= 80) return 'is-high';
  if (pct >= 40) return 'is-mid';
  return 'is-low';
}

export function ProgressSummaryTable({ items }) {
  return (
    <div className="progress-table-section">
      <div className="roles-group-header">
        <div>
          <h3>Project Metrics Summary</h3>
          <p>Live overview synced with Projects table and employee assignments.</p>
        </div>
      </div>

      <div className="table-wrapper progress-table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Status</th>
              <th>Employees Worked</th>
              <th>Budget</th>
              <th>Pending %</th>
              <th>Progress</th>
              <th>Deadline</th>
            </tr>
          </thead>
          <tbody id="progressMetricsTableBody">
            {items.map((item) => (
              <tr key={item.project.id}>
                <td>
                  <div className="table-member-cell">
                    <strong>{item.project.name}</strong>
                    <small>
                      {item.project.id} · {item.project.client}
                    </small>
                  </div>
                </td>
                <td>
                  <StatusBadge label={item.project.status} />
                </td>
                <td>{item.team.allNames.length > 0 ? item.team.allNames.join(', ') : 'Unassigned'}</td>
                <td>{item.project.budget}</td>
                <td>{item.pendingPct}%</td>
                <td>
                  <div className="table-perf-cell">
                    <div className="perf-bar-track mini">
                      <div
                        className={`perf-bar-fill ${getBarColorClass(item.progressPct)}`}
                        style={{ width: `${item.progressPct}%` }}
                      />
                    </div>
                    <strong>{item.progressPct}%</strong>
                  </div>
                </td>
                <td>{item.project.deadline}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
