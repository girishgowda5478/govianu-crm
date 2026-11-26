import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, CalendarCheck } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import PageHeader from '../components/common/PageHeader';
import FollowUpList from '../components/followups/FollowUpList';
import FollowUpFormModal from '../components/followups/FollowUpFormModal';
import EmptyState from '../components/common/EmptyState';
import { EMPLOYEES } from '../data/constants';
import { todayISO } from '../utils/helpers';
import '../styles/followups.css';

const TABS = [
  { id: 'overdue', label: 'Overdue', empty: 'No overdue follow-ups. Nice work.' },
  { id: 'today', label: 'Due today', empty: 'Nothing due today.' },
  { id: 'upcoming', label: 'Upcoming', empty: 'No upcoming follow-ups scheduled.' },
  { id: 'completed', label: 'Completed', empty: 'No completed follow-ups yet.' },
  { id: 'all', label: 'All', empty: 'No follow-ups yet.' },
];

export default function FollowUps() {
  const { followUps, leadById } = useCrm();
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(false);
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'today';
  const owner = params.get('owner') || '';
  const today = todayISO();

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const scoped = useMemo(
    () => followUps.filter((f) => leadById[f.leadId] && (!owner || leadById[f.leadId].assignedTo === owner)),
    [followUps, leadById, owner],
  );

  const groups = useMemo(() => {
    const asc = (a, b) => a.date.localeCompare(b.date);
    const pending = scoped.filter((f) => f.status === 'Pending');
    return {
      overdue: pending.filter((f) => f.date < today).sort(asc),
      today: pending.filter((f) => f.date === today).sort(asc),
      upcoming: pending.filter((f) => f.date > today).sort(asc),
      completed: scoped.filter((f) => f.status !== 'Pending').sort((a, b) => b.date.localeCompare(a.date)),
      all: [...scoped].sort((a, b) => b.date.localeCompare(a.date)),
    };
  }, [scoped, today]);

  const active = TABS.find((t) => t.id === tab);

  return (
    <div className="page">
      <PageHeader
        title="Follow-ups"
        description={`${groups.overdue.length} overdue, ${groups.today.length} due today and ${groups.upcoming.length} upcoming.`}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>
            <Plus size={16} />
            Schedule follow-up
          </button>
        }
      />

      <div className="card card-flush">
        <div className="fu-toolbar">
          <div className="tabs" role="tablist" aria-label="Follow-up views">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={`tab${tab === t.id ? ' active' : ''}${t.id === 'overdue' && groups.overdue.length ? ' tab-alert' : ''}`}
                onClick={() => setParam('tab', t.id)}
              >
                {t.label}
                <span className="tab-count">{groups[t.id].length}</span>
              </button>
            ))}
          </div>
          <select className="input fu-owner-filter" value={owner} onChange={(e) => setParam('owner', e.target.value)} aria-label="Filter by employee">
            <option value="">Everyone</option>
            {EMPLOYEES.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </div>

        <div className="fu-panel" role="tabpanel">
          <FollowUpList items={groups[tab]} empty={<EmptyState icon={CalendarCheck} title={active.empty} />} />
        </div>
      </div>

      {adding && <FollowUpFormModal onClose={() => setAdding(false)} />}
    </div>
  );
}
