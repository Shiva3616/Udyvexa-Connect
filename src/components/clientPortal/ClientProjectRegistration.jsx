import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { extractApiError } from '@/services/apiClient';
import { projectRequestsService } from '@/services/projectRequestsService';
import { projectRegistrationSchema } from '@/validations/projectSchemas';
import { useAuth } from '@/hooks/useAuth';
import { Modal } from '@/components/common/Modal';

const createDefaultValues = (user) => ({
  username: user?.name || '',
  email: user?.email || '',
  phone: user?.phone || '',
  budget: '',
  projectName: '',
  description: '',
  note: '',
});

const toFormValues = (request, user) => ({
  username: request?.username || user?.name || '',
  email: request?.email || user?.email || '',
  phone: request?.phone || user?.phone || '',
  budget: String(request?.budget || '').replace(/[^\d.]/g, ''),
  projectName: request?.projectName || '',
  description: request?.description || '',
  note: request?.note || '',
});

export function ClientProjectRegistration({ showInline = true, showLauncher = true }) {
  const { user } = useAuth();
  const launcherRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const [request, setRequest] = useState(null);
  const [editing, setEditing] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [dragPosition, setDragPosition] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(projectRegistrationSchema),
    defaultValues: createDefaultValues(user),
  });

  useEffect(() => {
    let active = true;
    const refreshRequest = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const { request: savedRequest } = await projectRequestsService.fetchMine();
        if (!active) return;
        setRequest(savedRequest || null);
        setEditing(!savedRequest);
        reset(toFormValues(savedRequest, user));
      } catch (error) {
        if (active) setLoadError(extractApiError(error));
      } finally {
        if (active) setLoading(false);
      }
    };

    reset(createDefaultValues(user));
    refreshRequest();
    window.addEventListener('client-project-request-updated', refreshRequest);

    return () => {
      active = false;
      window.removeEventListener('client-project-request-updated', refreshRequest);
    };
  }, [reset, user?.email, user?.name, user?.phone]);

  const saveRequest = async (values) => {
    const wasExisting = Boolean(request);
    setSubmitError('');
    setStatusMessage('');
    try {
      const result = await projectRequestsService.saveMine(values);
      setRequest(result.request);
      reset(toFormValues(result.request, user));
      setEditing(false);
      setStatusMessage(
        wasExisting
          ? 'Project details updated successfully.'
          : 'Request submitted successfully.'
      );
      window.dispatchEvent(new Event('client-project-request-updated'));
    } catch (error) {
      setSubmitError(extractApiError(error));
    }
  };

  const cancelEdit = () => {
    reset(toFormValues(request, user));
    setEditing(false);
    setSubmitError('');
    setStatusMessage('');
  };

  const readOnly = Boolean(request) && !editing;

  const startDrag = (event) => {
    if (event.button > 0) return;
    const bounds = launcherRef.current?.getBoundingClientRect();
    if (!bounds) return;
    dragRef.current = {
      pointerId: event.pointerId,
      offsetY: event.clientY - bounds.top,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setIsDragging(true);
  };

  const moveLauncher = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.moved && Math.abs(event.clientX - drag.startX) < 5 && Math.abs(event.clientY - drag.startY) < 5) {
      return;
    }
    drag.moved = true;
    const bounds = launcherRef.current?.getBoundingClientRect();
    if (!bounds) return;
    setDragPosition({
      y: Math.max(0, Math.min(window.innerHeight - bounds.height, event.clientY - drag.offsetY)),
    });
  };

  const finishDrag = (event) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;
    suppressClickRef.current = dragRef.current.moved;
    if (suppressClickRef.current) {
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
    dragRef.current = null;
    setIsDragging(false);
  };

  const handleLauncherClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setIsModalOpen(true);
  };

  const moveWithKeyboard = (event) => {
    const offset = event.key === 'ArrowUp' ? -10 : event.key === 'ArrowDown' ? 10 : 0;
    if (!offset) return;
    event.preventDefault();
    const bounds = launcherRef.current?.getBoundingClientRect();
    if (!bounds) return;
    setDragPosition((current) => ({
      y: Math.max(0, Math.min(window.innerHeight - bounds.height, (current?.y ?? bounds.top) + offset)),
    }));
  };

  const registrationForm = (
    <form
      id="clientProjectRegistrationForm"
      className={`client-project-registration-form${isModalOpen ? '' : ' client-project-registration-inline'}`}
      onSubmit={handleSubmit(saveRequest)}
      noValidate
    >
      {request && !editing && (
        <p className="client-project-registration-state" role="status">
          Submitted · {request.status || 'Pending'}
        </p>
      )}

      <div className="client-project-registration-grid">
        <div className="client-project-registration-field">
          <label htmlFor="projectRequestUsername">Contact name</label>
          <input id="projectRequestUsername" autoComplete="name" readOnly {...register('username')} />
          {errors.username && <span className="field-error">{errors.username.message}</span>}
        </div>
        <div className="client-project-registration-field">
          <label htmlFor="projectRequestEmail">Email</label>
          <input id="projectRequestEmail" type="email" autoComplete="email" readOnly {...register('email')} />
          {errors.email && <span className="field-error">{errors.email.message}</span>}
        </div>
        <div className="client-project-registration-field">
          <label htmlFor="projectRequestPhone">Phone number</label>
          <input
            id="projectRequestPhone"
            type="tel"
            autoComplete="tel"
            placeholder="Enter your phone number"
            readOnly={readOnly}
            {...register('phone')}
          />
          {errors.phone && <span className="field-error">{errors.phone.message}</span>}
        </div>
        <div className="client-project-registration-field">
          <label htmlFor="projectRequestBudget">Budget (₹)</label>
          <input
            id="projectRequestBudget"
            type="number"
            min="1"
            step="1"
            placeholder="e.g. 50000"
            readOnly={readOnly}
            {...register('budget')}
          />
          {errors.budget && <span className="field-error">{errors.budget.message}</span>}
        </div>
        <div className="client-project-registration-field client-project-registration-wide">
          <label htmlFor="projectRequestName">Project name</label>
          <input
            id="projectRequestName"
            type="text"
            placeholder="What would you like to build?"
            readOnly={readOnly}
            {...register('projectName')}
          />
          {errors.projectName && <span className="field-error">{errors.projectName.message}</span>}
        </div>
        <div className="client-project-registration-field client-project-registration-wide">
          <label htmlFor="projectRequestDescription">Description</label>
          <textarea
            id="projectRequestDescription"
            rows={3}
            placeholder="Describe the project and its goals"
            readOnly={readOnly}
            {...register('description')}
          />
          {errors.description && <span className="field-error">{errors.description.message}</span>}
        </div>
        <div className="client-project-registration-field client-project-registration-wide">
          <label htmlFor="projectRequestNote">Note (optional)</label>
          <textarea
            id="projectRequestNote"
            rows={2}
            placeholder="Add any other details for our team"
            readOnly={readOnly}
            {...register('note')}
          />
          {errors.note && <span className="field-error">{errors.note.message}</span>}
        </div>
      </div>

      {submitError && <p className="assign-form-message error" role="alert">{submitError}</p>}
      {statusMessage && <p className="assign-form-message success" role="status">{statusMessage}</p>}

      <div className="client-project-registration-actions">
        {readOnly ? (
          <>
            <button type="button" className="edit-assign-btn" onClick={() => {
              setEditing(true);
              setStatusMessage('');
            }}>
              Edit Details
            </button>
            {isModalOpen && (
              <button type="button" className="cancel-btn" onClick={() => setIsModalOpen(false)}>
                Close
              </button>
            )}
          </>
        ) : (
          <>
            {!request && (
              <button
                type="button"
                className="edit-assign-btn"
                onClick={() => document.getElementById('projectRequestPhone')?.focus()}
              >
                Edit Details
              </button>
            )}
            {request && (
              <button type="button" className="cancel-btn" onClick={cancelEdit}>
                Cancel
              </button>
            )}
            <button type="submit" className="save-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : request ? 'Save Changes' : 'Send Request'}
            </button>
          </>
        )}
      </div>
    </form>
  );

  return (
    <>
      {showLauncher && <div
        ref={launcherRef}
        className={`client-project-registration-launcher${isDragging ? ' is-dragging' : ''}`}
        style={dragPosition ? { top: `${dragPosition.y}px`, bottom: 'auto' } : undefined}
      >
        <button
          type="button"
          className="client-project-registration-trigger"
          aria-label="Project Registration"
          aria-haspopup="dialog"
          title="Drag to move. Click to open the project registration form."
          onPointerDown={startDrag}
          onPointerMove={moveLauncher}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onKeyDown={moveWithKeyboard}
          onClick={handleLauncherClick}
        >
          <img src="/logo-emblem.png" alt="" />
          <span>Project Registration</span>
        </button>
      </div>}

      {showInline && !isModalOpen && (
        loading ? (
          <p className="client-project-registration-state" role="status">Loading your project details…</p>
        ) : loadError ? (
          <p className="client-project-registration-state client-portal-error" role="alert">{loadError}</p>
        ) : registrationForm
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        labelledby="clientProjectRegistrationTitle"
        title="Project Registration"
        subtitle="Submit or edit the project details linked to your account."
        className="client-project-registration-modal"
      >
        {loading ? (
          <p className="client-project-registration-state" role="status">Loading your project details…</p>
        ) : loadError ? (
          <p className="client-project-registration-state client-portal-error" role="alert">{loadError}</p>
        ) : registrationForm}
      </Modal>
    </>
  );
}
