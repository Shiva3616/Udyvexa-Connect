import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '@/components/common/Modal';
import { addClientSchema } from '@/validations/clientSchemas';

export function AddClientModal({ isOpen, onClose, onAddClient }) {
  const [errorMsg, setErrorMsg] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(addClientSchema),
    defaultValues: {
      clientName: '',
      organization: '',
      projectName: '',
      budget: '',
      deadline: '',
      description: '',
      status: 'Pending',
    },
  });

  const submitForm = async (values) => {
    setErrorMsg('');
    try {
      await onAddClient(values);
      reset();
      onClose();
    } catch (err) {
      setErrorMsg(typeof err === 'string' ? err : err?.message || 'Unable to add client.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledby="addClientModalTitle"
      title="Add New Client"
      subtitle="Enter the client and initial project details below."
    >
      <form onSubmit={handleSubmit(submitForm)} noValidate>
        <div className="modal-form-grid">
          <div>
            <label htmlFor="newClientName">Client Name</label>
            <input id="newClientName" type="text" placeholder="Enter client name" {...register('clientName')} />
            {errors.clientName && <span className="field-error">{errors.clientName.message}</span>}
          </div>
          <div>
            <label htmlFor="newClientOrg">Organization</label>
            <input id="newClientOrg" type="text" placeholder="Enter organization" {...register('organization')} />
            {errors.organization && <span className="field-error">{errors.organization.message}</span>}
          </div>
        </div>

        <label htmlFor="newClientProject">Project Name</label>
        <input id="newClientProject" type="text" placeholder="e.g., CRM Portal" {...register('projectName')} />
        {errors.projectName && <span className="field-error">{errors.projectName.message}</span>}

        <div className="modal-form-grid">
          <div>
            <label htmlFor="newClientBudget">Budget</label>
            <input id="newClientBudget" type="text" placeholder="e.g., ₹80,000" {...register('budget')} />
            {errors.budget && <span className="field-error">{errors.budget.message}</span>}
          </div>
          <div>
            <label htmlFor="newClientStatus">Status</label>
            <select id="newClientStatus" {...register('status')}>
              <option value="Pending">Pending</option>
              <option value="Active">Active</option>
            </select>
          </div>
        </div>

        <label htmlFor="newClientDeadline">Deadline</label>
        <input id="newClientDeadline" type="text" placeholder="e.g., 15 February 2027" {...register('deadline')} />
        {errors.deadline && <span className="field-error">{errors.deadline.message}</span>}

        <label htmlFor="newClientDesc">Project Description</label>
        <textarea id="newClientDesc" rows={2} placeholder="Brief scope summary" {...register('description')} />
        {errors.description && <span className="field-error">{errors.description.message}</span>}

        {errorMsg && <p className="assign-form-message error">{errorMsg}</p>}

        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="save-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Client'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
