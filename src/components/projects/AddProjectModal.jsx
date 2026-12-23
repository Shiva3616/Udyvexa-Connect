import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '@/components/common/Modal';
import { addProjectSchema } from '@/validations/projectSchemas';

export function AddProjectModal({ isOpen, onClose, onAddProject }) {
  const [errorMsg, setErrorMsg] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(addProjectSchema),
    defaultValues: {
      name: '',
      client: '',
      contact: '',
      budget: '',
      status: 'Pending',
      deadline: '',
      description: '',
    },
  });

  const submitForm = async (values) => {
    setErrorMsg('');
    try {
      await onAddProject(values);
      reset();
      onClose();
    } catch (err) {
      setErrorMsg(typeof err === 'string' ? err : err?.message || 'Unable to add project.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledby="addProjectModalTitle"
      title="Add New Project"
      subtitle="Create a new project to track progress and assign teams."
    >
      <form onSubmit={handleSubmit(submitForm)} noValidate>
        <div className="modal-form-grid">
          <div>
            <label htmlFor="newProjName">Project Name</label>
            <input id="newProjName" type="text" placeholder="e.g., LMS Portal" {...register('name')} />
            {errors.name && <span className="field-error">{errors.name.message}</span>}
          </div>
          <div>
            <label htmlFor="newProjClient">Organization / Client</label>
            <input id="newProjClient" type="text" placeholder="e.g., BrightEdu" {...register('client')} />
            {errors.client && <span className="field-error">{errors.client.message}</span>}
          </div>
        </div>

        <div className="modal-form-grid">
          <div>
            <label htmlFor="newProjContact">Contact Person</label>
            <input id="newProjContact" type="text" placeholder="e.g., Kiran Rao" {...register('contact')} />
          </div>
          <div>
            <label htmlFor="newProjBudget">Budget</label>
            <input id="newProjBudget" type="text" placeholder="e.g., ₹95,000" {...register('budget')} />
            {errors.budget && <span className="field-error">{errors.budget.message}</span>}
          </div>
        </div>

        <div className="modal-form-grid">
          <div>
            <label htmlFor="newProjStatus">Project Status</label>
            <select id="newProjStatus" {...register('status')}>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div>
            <label htmlFor="newProjDeadline">Deadline</label>
            <input id="newProjDeadline" type="text" placeholder="e.g., 28 Feb 2027" {...register('deadline')} />
            {errors.deadline && <span className="field-error">{errors.deadline.message}</span>}
          </div>
        </div>

        <label htmlFor="newProjDesc">Description</label>
        <textarea id="newProjDesc" rows={2} placeholder="Brief project overview" {...register('description')} />
        {errors.description && <span className="field-error">{errors.description.message}</span>}

        {errorMsg && <p className="assign-form-message error">{errorMsg}</p>}

        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="save-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
