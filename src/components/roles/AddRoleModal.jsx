import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '@/components/common/Modal';
import { addRoleSchema } from '@/validations/roleSchemas';

export function AddRoleModal({ isOpen, onClose, onAddMember }) {
  const [errorMsg, setErrorMsg] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(addRoleSchema),
    defaultValues: {
      roleType: 'developer',
      status: 'Available',
      name: '',
      designation: '',
      email: '',
      phone: '',
      experience: '',
      skills: '',
    },
  });

  const submitForm = async (values) => {
    setErrorMsg('');
    try {
      await onAddMember(values);
      reset();
      onClose();
    } catch (err) {
      setErrorMsg(typeof err === 'string' ? err : err?.message || 'Unable to add team member.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledby="addRoleModalTitle"
      className="add-role-modal"
      title="Add Team Lead / Developer"
      subtitle="New members immediately appear in Roles and in project assignments."
    >
      <form id="addRoleForm" onSubmit={handleSubmit(submitForm)} noValidate>
        <div className="modal-form-grid">
          <div>
            <label htmlFor="newMemberRoleType">Role Type</label>
            <select id="newMemberRoleType" {...register('roleType')}>
              <option value="lead">Team Lead</option>
              <option value="developer">Developer</option>
            </select>
          </div>
          <div>
            <label htmlFor="newMemberStatus">Status</label>
            <select id="newMemberStatus" {...register('status')}>
              <option value="Available">Available</option>
              <option value="Active">Active</option>
              <option value="Busy">Busy</option>
            </select>
          </div>
        </div>

        <label htmlFor="newMemberName">Full Name</label>
        <input id="newMemberName" type="text" placeholder="e.g., Priya Nair" {...register('name')} />
        {errors.name && <span className="field-error">{errors.name.message}</span>}

        <label htmlFor="newMemberDesignation">Designation / Title</label>
        <input
          id="newMemberDesignation"
          type="text"
          placeholder="e.g., Senior Tech Lead or React Developer"
          {...register('designation')}
        />
        {errors.designation && <span className="field-error">{errors.designation.message}</span>}

        <div className="modal-form-grid">
          <div>
            <label htmlFor="newMemberEmail">Email Address</label>
            <input id="newMemberEmail" type="email" placeholder="name@udyvexa.com" {...register('email')} />
            {errors.email && <span className="field-error">{errors.email.message}</span>}
          </div>
          <div>
            <label htmlFor="newMemberPhone">Phone Number</label>
            <input id="newMemberPhone" type="tel" placeholder="+91 98450 00000" {...register('phone')} />
          </div>
        </div>

        <div className="modal-form-grid">
          <div>
            <label htmlFor="newMemberExperience">Experience</label>
            <input id="newMemberExperience" type="text" placeholder="e.g., 5 yrs" {...register('experience')} />
          </div>
          <div>
            <label htmlFor="newMemberSkills">Skills (comma-separated)</label>
            <input
              id="newMemberSkills"
              type="text"
              placeholder="e.g., React, Node.js, SQL"
              {...register('skills')}
            />
          </div>
        </div>

        {errorMsg && (
          <p className="assign-form-message error" role="status">
            {errorMsg}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="save-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Adding...' : 'Add Member'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
