import { useState } from 'react';
import { useCrm } from '../../context/CrmContext';
import { useUi } from '../../context/UiContext';
import FollowUpItem from './FollowUpItem';
import FollowUpFormModal from './FollowUpFormModal';
import ConfirmDialog from '../common/ConfirmDialog';

// A list of follow-ups that owns its own edit / delete dialogs.
export default function FollowUpList({ items, showLead = true, empty = null }) {
  const { leadById, updateFollowUp, deleteFollowUp } = useCrm();
  const { toast } = useUi();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  if (!items.length) return empty;

  const name = (f) => leadById[f.leadId]?.name || 'lead';

  return (
    <>
      <ul className="fu-list">
        {items.map((f) => (
          <FollowUpItem
            key={f.id}
            followUp={f}
            lead={leadById[f.leadId]}
            showLead={showLead}
            onComplete={(fu) => {
              updateFollowUp(fu.id, { status: 'Completed' });
              toast(`Follow-up with ${name(fu)} marked done`);
            }}
            onStatus={(fu, status) => {
              updateFollowUp(fu.id, { status });
              toast(`Follow-up marked ${status.toLowerCase()}`);
            }}
            onEdit={setEditing}
            onDelete={setDeleting}
          />
        ))}
      </ul>

      {editing && <FollowUpFormModal followUp={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete this follow-up?"
          message={`The ${deleting.type.toLowerCase()} with ${name(deleting)} on this date will be removed.`}
          confirmLabel="Delete follow-up"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            deleteFollowUp(deleting.id);
            toast('Follow-up deleted');
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}
