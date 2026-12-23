import { motion } from 'framer-motion';
import { Activity, CheckCircle, FolderKanban, WalletCards } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ClientPortalGate } from '@/components/clientPortal/ClientPortalGate';
import { ProjectShowcase } from '@/components/dashboard/ProjectShowcase';
import { useClientPortalData } from '@/hooks/useClientPortalData';
import { formatCurrencyINR, parseBudgetNumber } from '@/utils/format';

function getStatus(project) {
  return String(project.status || '').toLowerCase().includes('complete') || project.progress >= 100
    ? 'Completed'
    : project.status;
}

export default function ClientDashboardPage() {
  const { client, projects, loading, error, userName } = useClientPortalData();
  const completedCount = projects.filter((project) => getStatus(project) === 'Completed').length;
  const activeCount = projects.filter((project) =>
    ['In Progress', 'Active'].includes(getStatus(project))
  ).length;
  const projectBudget = projects.reduce(
    (total, project) => total + parseBudgetNumber(project.budget),
    0
  ) || parseBudgetNumber(client?.budget);
  const cards = [
    { label: 'My Projects', value: projects.length, Icon: FolderKanban, tone: 'projects-icon' },
    { label: 'In Progress', value: activeCount, Icon: Activity, tone: 'active-icon' },
    { label: 'Completed', value: completedCount, Icon: CheckCircle, tone: 'completed-icon' },
    { label: 'Total Budget', value: formatCurrencyINR(projectBudget), Icon: WalletCards, tone: 'clients-icon' },
  ];

  return (
    <section className="page-view active-page client-portal-page" id="clientDashboard">
      <ClientPortalGate loading={loading} error={error} client={client}>
        <div className="dashboard-header client-portal-heading">
          <div>
            <h2>Welcome, {userName}</h2>
            <p>{client?.organization} · Your project activity and updates at a glance.</p>
          </div>
          <span className="client-count">Client Portal</span>
        </div>

        <ProjectShowcase />

        <div className="client-portal-metrics">
          {cards.map(({ label, value, Icon, tone }, index) => (
            <motion.article
              key={label}
              className="role-stat-card client-portal-stat"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: index * 0.05 }}
            >
              <span className="client-portal-stat-icon">
                <Icon className={tone} size={19} />
              </span>
              <span className="role-stat-label">{label}</span>
              <strong>{value}</strong>
            </motion.article>
          ))}
        </div>

        <section className="client-panel client-portal-projects-panel">
          <div className="client-panel-heading">
            <div>
              <h3>Project Progress</h3>
              <p>Current status of your projects</p>
            </div>
            <FolderKanban aria-hidden="true" />
          </div>
          {projects.length === 0 ? (
            <p className="client-portal-empty">No projects are linked to your client profile yet.</p>
          ) : (
            <div className="client-portal-progress-list">
              {projects.map((project, index) => {
                const progress = Math.max(0, Math.min(100, Number(project.progress) || 0));
                return (
                  <motion.article
                    className="client-portal-progress-item"
                    key={project.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.24, delay: index * 0.06 }}
                  >
                    <div className="client-portal-progress-heading">
                      <div>
                        <strong>{project.name}</strong>
                        <span>{project.id}</span>
                      </div>
                      <StatusBadge label={getStatus(project)} />
                    </div>
                    <div className="client-detail-progress-header">
                      <span>Progress</span>
                      <strong>{progress}%</strong>
                    </div>
                    <div
                      className="client-progress-track"
                      role="progressbar"
                      aria-label={`${project.name} progress`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress}
                    >
                      <motion.div
                        className="client-progress-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.7, delay: index * 0.06 }}
                      />
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>
      </ClientPortalGate>
    </section>
  );
}
