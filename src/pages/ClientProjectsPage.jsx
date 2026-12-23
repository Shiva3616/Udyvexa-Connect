import { useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, FolderKanban } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ClientPortalGate } from '@/components/clientPortal/ClientPortalGate';
import { useClientPortalData } from '@/hooks/useClientPortalData';

export default function ClientProjectsPage() {
  const { client, projects, loading, error } = useClientPortalData();
  const [selectedProject, setSelectedProject] = useState(null);

  const formatFieldLabel = (key) => key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (letter) => letter.toUpperCase());

  const formatFieldValue = (key, value) => {
    if (key === 'progress' && Number.isFinite(Number(value))) return `${value}%`;
    if (Array.isArray(value)) return value.map((item) => (
      typeof item === 'object' && item !== null ? Object.values(item).join(' · ') : String(item)
    )).join(', ');
    if (typeof value === 'object' && value !== null) return JSON.stringify(value);
    return String(value);
  };

  return (
    <section className="content-section page-view active-page client-portal-page" id="clientProjects">
      <ClientPortalGate loading={loading} error={error} client={client}>
        <div className="section-heading client-portal-heading">
          <div>
            <h2>My Projects</h2>
            <p className="client-page-subtitle">
              Project status, progress, budget, and delivery dates for {client?.organization}.
            </p>
          </div>
          <span className="client-count">Projects: {projects.length}</span>
        </div>

        <div className="client-portal-project-list">
          {projects.length === 0 ? (
            <EmptyState
              title="No projects yet"
              description="Projects linked to your client profile will appear here."
            />
          ) : (
            projects.map((project, index) => {
              const progress = Math.max(0, Math.min(100, Number(project.progress) || 0));
              const status =
                String(project.status || '').toLowerCase().includes('complete') || progress >= 100
                  ? 'Completed'
                  : project.status;
              return (
                <motion.article
                  key={project.id}
                  className="client-portal-project-card"
                  role="button"
                  tabIndex={0}
                  aria-label={`View full details for ${project.name}`}
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: index * 0.06 }}
                >
                  <div className="client-portal-project-header">
                    <div className="client-portal-project-title">
                      <span className="client-portal-project-icon"><FolderKanban size={18} /></span>
                      <div>
                        <h3>{project.name}</h3>
                        <p>{project.id} · {project.client}</p>
                      </div>
                    </div>
                    <StatusBadge label={status} />
                  </div>

                  <p className="client-portal-project-description">{project.description}</p>

                  <div className="client-portal-project-meta">
                    <div><span>Project budget</span><strong>{project.budget || '—'}</strong></div>
                    <div>
                      <span><CalendarDays size={13} /> Deadline</span>
                      <strong>{project.deadline || '—'}</strong>
                    </div>
                    <div><span>Progress</span><strong>{progress}%</strong></div>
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
            })
          )}
        </div>

        <Modal
          isOpen={Boolean(selectedProject)}
          onClose={() => setSelectedProject(null)}
          labelledby="clientProjectDetailsTitle"
          title={selectedProject?.name || 'Project Details'}
          subtitle={selectedProject ? `${selectedProject.id} · ${selectedProject.client}` : ''}
          className="client-project-info-modal"
          footer={(
            <button type="button" className="cancel-btn" onClick={() => setSelectedProject(null)}>
              Close
            </button>
          )}
        >
          {selectedProject && (
            <div className="client-project-info-grid">
              {Object.entries(selectedProject)
                .filter(([, value]) => value !== null && value !== undefined && value !== '')
                .map(([key, value]) => (
                  <div
                    className={`client-project-info-field${key.toLowerCase().includes('description') ? ' is-wide' : ''}`}
                    key={key}
                  >
                    <span>{formatFieldLabel(key)}</span>
                    <strong>{formatFieldValue(key, value)}</strong>
                  </div>
                ))}
            </div>
          )}
        </Modal>
      </ClientPortalGate>
    </section>
  );
}
