import { useMemo, useState } from 'react';
import Modal from '../common/Modal';
import FormField from '../common/FormField';
import { useCrm } from '../../context/CrmContext';
import { useUi } from '../../context/UiContext';
import { FOLLOWUP_STATUSES, FOLLOWUP_TYPES } from '../../data/constants';
import { todayISO } from '../../utils/helpers';

// followUp: edit an existing follow-up. leadId: add one for a fixed lead.
export default function FollowUpFormModal({ followUp, leadId, onClose }) {
  const { leads, leadById, addFollowUp, updateFollowUp } = useCrm();
  const { toast } = useUi();
  const isEdit = Boolean(followUp);

  const [form, setForm] = useState(() =>
    isEdit
      ? { ...followUp }
      : { leadId: leadId || '', date: todayISO(), type: 'Call', notes: '', status: 'Pending' },
  );
  const [errors, setErrors] = useState({});

  const sortedLeads = useMemo(() => [...leads].sort((a, b) => a.name.localeCompare(b.name)), [leads]);
  const fixedLead = leadId || (isEdit && followUp.leadId);

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = {};
    if (!form.leadId) e.leadId = 'Choose the lead to follow up with.';
    if (!form.date) e.date = 'Pick a date.';
    else if (!isEdit && form.status === 'Pending' && form.date < todayISO()) e.date = 'Pick today or a future date.';
    if (!form.type) e.type = 'Choose how you’ll follow up.';
    if (form.notes.trim().length < 3) e.notes = 'Add a short note about what this follow-up is for.';
    setErrors(e);
    if (Object.keys(e).length) return;

    const data = { leadId: form.leadId, date: form.date, type: form.type, notes: form.notes.trim(), status: form.status };
    const name = leadById[form.leadId]?.name || 'lead';
    if (isEdit) {
      updateFollowUp(followUp.id, data);
      toast(`Follow-up with ${name} updated`);
    } else {
      addFollowUp(data);
      toast(`Follow-up with ${name} scheduled`);
    }
    onClose();
  };

  return (
    <Modal
      title={isEdit ? 'Edit follow-up' : 'Schedule follow-up'}
      subtitle={fixedLead ? leadById[fixedLead]?.name : 'Fields marked * are required.'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="fu-form" className="btn btn-primary">
            {isEdit ? 'Save changes' : 'Schedule follow-up'}
          </button>
        </>
      }
    >
      <form id="fu-form" className="form-grid" onSubmit={submit} noValidate>
        {!fixedLead && (
          <FormField label="Lead" htmlFor="fu-lead" required error={errors.leadId} full>
            <select id="fu-lead" className="input" value={form.leadId} onChange={set('leadId')}>
              <option value="">Select lead</option>
              {sortedLeads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.phone})
                </option>
              ))}
            </select>
          </FormField>
        )}
        <FormField label="Date" htmlFor="fu-date" required error={errors.date}>
          <input id="fu-date" type="date" className="input" value={form.date} onChange={set('date')} />
        </FormField>
        <FormField label="Type" htmlFor="fu-type" required error={errors.type}>
          <select id="fu-type" className="input" value={form.type} onChange={set('type')}>
            {FOLLOWUP_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </FormField>
        {isEdit && (
          <FormField label="Status" htmlFor="fu-status" required>
            <select id="fu-status" className="input" value={form.status} onChange={set('status')}>
              {FOLLOWUP_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </FormField>
        )}
        <FormField label="Notes" htmlFor="fu-notes" required error={errors.notes} full>
          <textarea id="fu-notes" className="input textarea" rows={3} value={form.notes} onChange={set('notes')} placeholder="What to discuss, documents to send, outcome of the call…" />
        </FormField>
      </form>
    </Modal>
  );
}
