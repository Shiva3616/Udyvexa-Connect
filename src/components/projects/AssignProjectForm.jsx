import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown, Pencil, UserCheck, UserPlus } from 'lucide-react';
import { assignProjectSchema } from '@/validations/projectSchemas';

export function AssignProjectForm({
  projects,
  selectedProjectId,
  assignments,
  teamMembers,
  onSelectProject,
  onSaveAssignment,
  canAssign = false,
}) {
  const leads = teamMembers.filter((m) => m.roleType === 'lead');
  const developers = teamMembers.filter((m) => m.roleType === 'developer');

  const existing = selectedProjectId ? assignments[selectedProjectId] : null;
  const hasSaved = Boolean(existing);

  const [isLocked, setIsLocked] = useState(hasSaved);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusTone, setStatusTone] = useState('');
  const [developersOpen, setDevelopersOpen] = useState(false);
  const developerPickerRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(assignProjectSchema),
    defaultValues: {
      projectId: selectedProjectId || '',
      teamLead: existing?.teamLead || '',
      teamMembers: existing?.teamMembers || [],
      startDate: existing?.startDate || '',
      endDate: existing?.endDate || '',
      note: existing?.note || '',
    },
  });

  useEffect(() => {
    const entry = selectedProjectId ? assignments[selectedProjectId] : null;
    reset({
      projectId: selectedProjectId || '',
      teamLead: entry?.teamLead || '',
      teamMembers: entry?.teamMembers || [],
      startDate: entry?.startDate || '',
      endDate: entry?.endDate || '',
      note: entry?.note || '',
    });
    setIsLocked(Boolean(entry));
    setStatusMessage('');
    setStatusTone('');
    setDevelopersOpen(false);
  }, [selectedProjectId, assignments, reset]);

  useEffect(() => {
    if (!developersOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!developerPickerRef.current?.contains(event.target)) {
        setDevelopersOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setDevelopersOpen(false);
        developerPickerRef.current?.querySelector('button')?.focus();
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [developersOpen]);

  const checkedMembers = watch('teamMembers') || [];
  const formDisabled = !canAssign || isLocked;
  const projectIdField = register('projectId');

  const toggleDeveloper = (devName) => {
    if (formDisabled) return;
    const exists = checkedMembers.includes(devName);
    const next = exists
      ? checkedMembers.filter((name) => name !== devName)
      : [...checkedMembers, devName];
    setValue('teamMembers', next, { shouldValidate: true });
  };

  const handleClear = () => {
    if (!canAssign) return;
    reset({
      projectId: selectedProjectId || '',
      teamLead: '',
      teamMembers: [],
      startDate: '',
      endDate: '',
      note: '',
    });
    setIsLocked(false);
    setStatusMessage('');
    setStatusTone('');
    setDevelopersOpen(false);
  };

  const onSubmit = async (values) => {
    if (!canAssign || isLocked) return;
    setStatusMessage('');
    try {
      await onSaveAssignment(values.projectId, {
        teamLead: values.teamLead,
        teamMembers: values.teamMembers,
        startDate: values.startDate,
        endDate: values.endDate,
        note: values.note || '',
      });
      setIsLocked(true);
      setStatusTone('success');
      setStatusMessage(`Assignment saved for ${values.projectId}. Click Edit Assignment to modify.`);
      setDevelopersOpen(false);
    } catch (err) {
      setStatusTone('error');
      setStatusMessage(typeof err === 'string' ? err : err?.message || 'Unable to save assignment.');
    }
  };

  return (
    <div className="client-panel assign-project-panel" id="assignProjectPanel">
      <div className="client-panel-heading">
        <div>
          <h3>Assign Project</h3>
          <p id="assignProjectSubtitle">
            {canAssign
              ? isLocked
                ? 'Assignment locked · click Edit Assignment to modify'
                : 'Assign team lead and developers'
              : 'View-only mode · Admin access required to assign'}
          </p>
        </div>
        <UserPlus size={20} />
      </div>

      <form id="assignProjectForm" className="assign-project-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="assign-top-row">
          <div className="assign-field">
            <label htmlFor="assignProjectSelect">Project</label>
            <select
              id="assignProjectSelect"
              {...projectIdField}
              onChange={(e) => {
                projectIdField.onChange(e);
                onSelectProject(e.target.value);
              }}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} — {p.name}
                </option>
              ))}
            </select>
            {errors.projectId && <span className="field-error">{errors.projectId.message}</span>}
          </div>

          <div className="assign-field">
            <label htmlFor="assignTeamLead">Team Lead</label>
            <select id="assignTeamLead" disabled={formDisabled} {...register('teamLead')}>
              <option value="">Select Team Lead</option>
              {leads.map((lead) => {
                const value = `${lead.name} (${lead.designation})`;
                return (
                  <option key={lead.id} value={value}>
                    {lead.name} — {lead.designation}
                  </option>
                );
              })}
            </select>
            {errors.teamLead && <span className="field-error">{errors.teamLead.message}</span>}
          </div>
        </div>

        <div className="assign-field">
          <div className="assign-field-header">
            <label>Team Members (Developers)</label>
            <span className="selected-members-count" id="selectedMembersCount">
              {checkedMembers.length} selected
            </span>
          </div>

          <div className="developer-picker" ref={developerPickerRef}>
            <button
              type="button"
              className="developer-picker-toggle"
              aria-expanded={developersOpen}
              aria-controls="teamMembersList"
              disabled={formDisabled}
              onClick={() => setDevelopersOpen((open) => !open)}
            >
              <span>
                {checkedMembers.length
                  ? `${checkedMembers.length} developer${checkedMembers.length === 1 ? '' : 's'} selected`
                  : 'Select developers'}
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>

            <div
              className="team-members-list developer-options"
              id="teamMembersList"
              role="group"
              aria-label="Select developers"
              hidden={!developersOpen}
            >
              {developers.map((dev) => {
                const checked = checkedMembers.includes(dev.name);
                return (
                  <label key={dev.id} className="member-option">
                    <input
                      type="checkbox"
                      name="teamMembers"
                      value={dev.name}
                      checked={checked}
                      disabled={formDisabled}
                      onChange={() => toggleDeveloper(dev.name)}
                    />
                    <span className="member-info">
                      <strong>{dev.name}</strong>
                      <small>{dev.designation}</small>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
          {errors.teamMembers && <span className="field-error">{errors.teamMembers.message}</span>}
        </div>

        <div className="assign-date-row">
          <div className="assign-field">
            <label htmlFor="assignStartDate">Start Date</label>
            <input type="date" id="assignStartDate" disabled={formDisabled} {...register('startDate')} />
            {errors.startDate && <span className="field-error">{errors.startDate.message}</span>}
          </div>

          <div className="assign-field">
            <label htmlFor="assignEndDate">End Date</label>
            <input type="date" id="assignEndDate" disabled={formDisabled} {...register('endDate')} />
            {errors.endDate && <span className="field-error">{errors.endDate.message}</span>}
          </div>
        </div>

        <div className="assign-field">
          <label htmlFor="assignNote">Note</label>
          <textarea
            id="assignNote"
            rows={2}
            disabled={formDisabled}
            placeholder="Add assignment instructions, milestones, or project notes..."
            {...register('note')}
          />
          {errors.note && <span className="field-error">{errors.note.message}</span>}
        </div>

        {statusMessage && (
          <p className={`assign-form-message ${statusTone}`} id="assignFormMessage" role="status">
            {statusMessage}
          </p>
        )}

        <div className="assign-form-actions">
          <button
            type="button"
            className="cancel-btn"
            id="clearAssignFormBtn"
            disabled={!canAssign || isLocked}
            onClick={handleClear}
          >
            Clear
          </button>

          <button
            type="button"
            className="edit-assign-btn"
            id="editAssignBtn"
            disabled={!canAssign || !hasSaved || !isLocked}
            onClick={() => {
              setIsLocked(false);
              setStatusMessage('Editing unlocked. Save changes with Assign Assignment.');
              setStatusTone('');
            }}
          >
            <Pencil size={14} />
            <span>Edit Assignment</span>
          </button>

          <button
            type="submit"
            className="primary-btn"
            id="assignSubmitBtn"
            disabled={!canAssign || isLocked || isSubmitting}
          >
            <UserCheck size={15} />
            <span>Assign Assignment</span>
          </button>
        </div>
      </form>
    </div>
  );
}
