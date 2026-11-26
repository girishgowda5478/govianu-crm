import { useMemo, useState } from 'react';
import Modal from '../common/Modal';
import FormField from '../common/FormField';
import { useCrm } from '../../context/CrmContext';
import { useUi } from '../../context/UiContext';
import { EMPLOYEES, PLATFORMS, SOURCES, STAGES } from '../../data/constants';
import { isValidEmail, isValidPhone, todayISO } from '../../utils/helpers';

const EMPTY = {
  name: '',
  phone: '',
  email: '',
  platformId: '',
  projectId: '',
  source: '',
  status: 'New',
  assignedTo: '',
  budget: '',
  notes: '',
};

export default function LeadFormModal({ lead, onClose, onSaved }) {
  const { projects, addLead, updateLead, nextFollowUpByLead } = useCrm();
  const { toast } = useUi();
  // A lead without an id is a prefill for a new lead (e.g. from a project).
  const isEdit = Boolean(lead?.id);
  const originalFollowUp = isEdit ? nextFollowUpByLead[lead.id] || '' : '';

  const [form, setForm] = useState(() => ({ ...EMPTY, ...(lead || {}), budget: lead?.budget ?? '', notes: lead?.notes ?? '' }));
  const [nextFollowUp, setNextFollowUp] = useState(originalFollowUp);
  const [errors, setErrors] = useState({});

  const projectOptions = useMemo(
    () => projects.filter((p) => !form.platformId || p.platformId === form.platformId),
    [projects, form.platformId],
  );

  const set = (field) => (e) => {
    const value = e.target.value;
    setForm((f) => {
      const next = { ...f, [field]: value };
      // Changing platform clears a project that belongs to another platform.
      if (field === 'platformId' && f.projectId) {
        const proj = projects.find((p) => p.id === f.projectId);
        if (proj && proj.platformId !== value) next.projectId = '';
      }
      // Picking a project fills in its platform.
      if (field === 'projectId' && value) {
        const proj = projects.find((p) => p.id === value);
        if (proj) next.platformId = proj.platformId;
      }
      return next;
    });
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter the customer’s full name.';
    if (!form.phone.trim()) e.phone = 'Enter a phone number.';
    else if (!isValidPhone(form.phone)) e.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (!form.email.trim()) e.email = 'Enter an email address.';
    else if (!isValidEmail(form.email)) e.email = 'Enter a valid email, like name@example.com.';
    if (!form.platformId) e.platformId = 'Choose a business platform.';
    if (!form.projectId) e.projectId = 'Choose the project they’re interested in.';
    if (!form.source) e.source = 'Choose where this lead came from.';
    if (!form.status) e.status = 'Choose a status.';
    if (!form.assignedTo) e.assignedTo = 'Assign this lead to someone.';
    if (form.budget !== '' && (Number.isNaN(Number(form.budget)) || Number(form.budget) < 0))
      e.budget = 'Enter the budget as a number in rupees.';
    if (nextFollowUp && nextFollowUp !== originalFollowUp && nextFollowUp < todayISO())
      e.nextFollowUp = 'Pick today or a future date.';
    return e;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const firstField = Object.keys(e)[0];
      document.getElementById(`lead-${firstField}`)?.focus();
      return;
    }
    const data = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      platformId: form.platformId,
      projectId: form.projectId,
      source: form.source,
      status: form.status,
      assignedTo: form.assignedTo,
      budget: form.budget === '' ? null : Number(form.budget),
      notes: form.notes.trim(),
    };
    if (isEdit) {
      updateLead(lead.id, data, nextFollowUp);
      toast(`${data.name} updated`);
      onSaved?.({ ...lead, ...data });
    } else {
      const created = addLead(data, nextFollowUp);
      toast(`${data.name} added to leads`);
      onSaved?.(created);
    }
  };

  const err = (f) => (errors[f] ? { 'aria-invalid': true, 'aria-describedby': `lead-${f}-error` } : {});

  return (
    <Modal
      title={isEdit ? 'Edit lead' : 'Add lead'}
      subtitle={isEdit ? lead.name : 'Fields marked * are required.'}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="lead-form" className="btn btn-primary">
            {isEdit ? 'Save changes' : 'Add lead'}
          </button>
        </>
      }
    >
      <form id="lead-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        <FormField label="Customer name" htmlFor="lead-name" required error={errors.name}>
          <input id="lead-name" className="input" value={form.name} onChange={set('name')} placeholder="e.g. Arjun Mehta" {...err('name')} />
        </FormField>

        <FormField label="Phone number" htmlFor="lead-phone" required error={errors.phone}>
          <input id="lead-phone" className="input" type="tel" inputMode="tel" value={form.phone} onChange={set('phone')} placeholder="98450 12345" {...err('phone')} />
        </FormField>

        <FormField label="Email" htmlFor="lead-email" required error={errors.email}>
          <input id="lead-email" className="input" type="email" value={form.email} onChange={set('email')} placeholder="name@example.com" {...err('email')} />
        </FormField>

        <FormField label="Business platform" htmlFor="lead-platformId" required error={errors.platformId}>
          <select id="lead-platformId" className="input" value={form.platformId} onChange={set('platformId')} {...err('platformId')}>
            <option value="">Select platform</option>
            {PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Interested project" htmlFor="lead-projectId" required error={errors.projectId}>
          <select id="lead-projectId" className="input" value={form.projectId} onChange={set('projectId')} {...err('projectId')}>
            <option value="">Select project</option>
            {projectOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Lead source" htmlFor="lead-source" required error={errors.source}>
          <select id="lead-source" className="input" value={form.source} onChange={set('source')} {...err('source')}>
            <option value="">Select source</option>
            {SOURCES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </FormField>

        <FormField label="Lead status" htmlFor="lead-status" required error={errors.status}>
          <select id="lead-status" className="input" value={form.status} onChange={set('status')} {...err('status')}>
            {STAGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </FormField>

        <FormField label="Assigned employee" htmlFor="lead-assignedTo" required error={errors.assignedTo}>
          <select id="lead-assignedTo" className="input" value={form.assignedTo} onChange={set('assignedTo')} {...err('assignedTo')}>
            <option value="">Select employee</option>
            {EMPLOYEES.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </FormField>

        <FormField label="Budget (₹)" htmlFor="lead-budget" error={errors.budget} hint="Optional">
          <input id="lead-budget" className="input" inputMode="numeric" value={form.budget} onChange={set('budget')} placeholder="e.g. 9500000" {...err('budget')} />
        </FormField>

        <FormField label="Next follow-up date" htmlFor="lead-nextFollowUp" error={errors.nextFollowUp} hint="Creates or moves the next pending follow-up">
          <input
            id="lead-nextFollowUp"
            className="input"
            type="date"
            value={nextFollowUp}
            min={todayISO()}
            onChange={(e) => {
              setNextFollowUp(e.target.value);
              if (errors.nextFollowUp) setErrors((er) => ({ ...er, nextFollowUp: undefined }));
            }}
            {...err('nextFollowUp')}
          />
        </FormField>

        <FormField label="Notes" htmlFor="lead-notes" full>
          <textarea id="lead-notes" className="input textarea" rows={3} value={form.notes} onChange={set('notes')} placeholder="Requirements, budget, timelines, preferences…" />
        </FormField>
      </form>
    </Modal>
  );
}
