import { CheckCircle, Clock3, FolderKanban, Users } from 'lucide-react';
import { motion } from 'framer-motion';

export function KpiCards({ metrics }) {
  const cards = [
    {
      label: 'Total Clients',
      value: metrics.clients,
      growth: metrics.clientsGrowth,
      note: 'vs last month',
      iconClass: 'clients-icon',
      Icon: Users,
      id: 'dashClientsCount',
    },
    {
      label: 'Total Projects',
      value: metrics.projects,
      growth: metrics.projectsGrowth,
      note: 'vs last month',
      iconClass: 'projects-icon',
      Icon: FolderKanban,
      id: 'dashProjectsCount',
    },
    {
      label: 'Pending Projects',
      value: metrics.pending,
      note: 'awaiting kickoff',
      iconClass: 'pending-icon',
      Icon: Clock3,
      id: 'dashPendingCount',
    },
    {
      label: 'Completed Projects',
      value: metrics.completed,
      growth: metrics.completedGrowth,
      note: 'successfully delivered',
      iconClass: 'completed-icon',
      Icon: CheckCircle,
      id: 'dashCompletedCount',
    },
  ];

  return (
    <div className="dashboard-metrics">
      {cards.map((card, index) => {
        const isNegative = String(card.growth || '').startsWith('-');
        return (
          <motion.div
            key={card.label}
            className="metric-card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: index * 0.04 }}
          >
            <div className="metric-top">
              <div>
                <p>{card.label}</p>
                <h2 id={card.id}>{card.value}</h2>
              </div>
              <div className={`metric-icon ${card.iconClass}`}>
                <card.Icon size={21} />
              </div>
            </div>
            <div className="metric-bottom">
              {card.growth && (
                <span className={`metric-growth${isNegative ? ' is-negative' : ''}`}>
                  {card.growth}
                </span>
              )}
              <span>{card.note}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
