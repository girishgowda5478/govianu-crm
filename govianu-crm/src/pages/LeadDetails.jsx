import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Phone, Mail, MessageCircle, Plus, CalendarClock, UserX } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { useUi } from '../context/UiContext';
import Avatar from '../components/common/Avatar';
import { StatusBadge, PlatformBadge } from '../components/common/Badges';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import FollowUpList from '../components/followups/FollowUpList';
import FollowUpFormModal from '../components/followups/FollowUpFormModal';
import { STAGES, STAGE_COLORS } from '../data/constants';
import { formatDate, formatINR, relativeDay, whatsappLink } from '../utils/helpers';
import '../styles/details.css';
import '../styles/followups.css';

export default function LeadDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { leadById, projectById, followUps, nextFollowUpByLead, updateLeadStatus, deleteLead } = useCrm();
  const { openLeadForm, toast } = useUi();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [adding, setAdding] = useState(false);

  const lead = leadById[id];
  const history = useMemo(
    () => followUps.filter((f) => f.leadId === id).sort((a, b) => b.date.localeCompare(a.date)),
    [followUps, id],
  );

  if (!lead) {
    return (
      <div className="page">
        <div className="card">
          <EmptyState
            icon={UserX}
            title="This lead doesn’t exist"
            text="It may have been deleted. Go back to the leads list to find another."
            action={<Link to="/leads" className="btn btn-primary">Back to leads</Link>}
          />
        </div>
      </div>
    );
  }

  const project = projectById[lead.projectId];
  const next = nextFollowUpByLead[lead.id];
  const stageIndex = STAGES.indexOf(lead.status);

  const fields = [
    { label: 'Customer name', value: lead.name },
    { label: 'Phone number', value: <a href={`tel:${lead.phone}`}>{lead.phone}</a> },
    { label: 'Email', value: <a href={`mailto:${lead.email}`}>{lead.email}</a> },
    { label: 'Interested project', value: project ? <Link to={`/projects?project=${project.id}`}>{project.name}</Link> : '—' },
    { label: 'Business platform', value: <PlatformBadge platformId={lead.platformId} /> },
    { label: 'Lead source', value: lead.source },
    { label: 'Lead status', value: <StatusBadge status={lead.status} /> },
    { label: 'Assigned employee', value: lead.assignedTo },
    { label: 'Budget', value: formatINR(lead.budget) },
    {
      label: 'Next follow-up date',
      value: next ? `${formatDate(next)} (${relativeDay(next)})` : 'Not scheduled',
    },
    { label: 'Enquiry received', value: formatDate(lead.createdAt.slice(0, 10)) },
    { label: 'Last updated', value: formatDate(lead.updatedAt.slice(0, 10)) },
  ];

  return (
    <div className="page">
      <button type="button" className="back-link" onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/leads'))}>
        <ArrowLeft size={16} />
        Back
      </button>

      <section className="card lead-hero">
        <div className="lead-hero-main">
          <Avatar name={lead.name} size={56} />
          <div>
            <h1 className="lead-name">{lead.name}</h1>
            <p className="lead-sub">
              {project?.name || 'No project'} <span className="sep" aria-hidden="true">/</span> {project?.location || ''}
            </p>
            <div className="lead-tags">
              <StatusBadge status={lead.status} />
              <PlatformBadge platformId={lead.platformId} />
            </div>
          </div>
        </div>
        <div className="lead-hero-actions">
          <a className="btn btn-secondary" href={`tel:${lead.phone}`}>
            <Phone size={16} /> Call
          </a>
          <a className="btn btn-secondary" href={whatsappLink(lead.phone)} target="_blank" rel="noreferrer">
            <MessageCircle size={16} /> WhatsApp
          </a>
          <a className="btn btn-secondary" href={`mailto:${lead.email}`}>
            <Mail size={16} /> Email
          </a>
          <button type="button" className="btn btn-primary" onClick={() => openLeadForm(lead)}>
            <Pencil size={16} /> Edit lead
          </button>
          <button type="button" className="icon-btn icon-btn-danger icon-btn-bordered" onClick={() => setConfirmDelete(true)} aria-label="Delete lead" title="Delete lead">
            <Trash2 size={17} />
          </button>
        </div>
      </section>

      <section className="card stage-card" aria-label="Move lead to stage">
        <div className="card-header">
          <h2 className="card-title">Pipeline stage</h2>
          <span className="muted small">Select a stage to move this lead</span>
        </div>
        <ol className="stage-track">
          {STAGES.map((s, i) => {
            const state = s === lead.status ? 'current' : lead.status !== 'Lost' && s !== 'Lost' && i < stageIndex ? 'done' : '';
            return (
              <li key={s}>
                <button
                  type="button"
                  className={`stage-step ${state}`}
                  style={{ '--stage-color': STAGE_COLORS[s] }}
                  aria-current={s === lead.status ? 'step' : undefined}
                  onClick={() => {
                    if (s === lead.status) return;
                    updateLeadStatus(lead.id, s);
                    toast(`${lead.name} moved to ${s}`);
                  }}
                >
                  <span className="stage-dot" />
                  {s}
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="details-grid">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Lead details</h2>
          </div>
          <dl className="info-grid">
            {fields.map((f) => (
              <div key={f.label} className="info-item">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <div className="notes-block">
            <h3 className="notes-title">Notes</h3>
            <p className="notes-text">{lead.notes || 'No notes yet. Edit the lead to add requirements and preferences.'}</p>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Follow-ups</h2>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setAdding(true)}>
              <Plus size={14} /> Schedule
            </button>
          </div>
          <FollowUpList
            items={history}
            showLead={false}
            empty={<EmptyState icon={CalendarClock} title="No follow-ups yet" text="Schedule a call, meeting or site visit." />}
          />
        </section>
      </div>

      {adding && <FollowUpFormModal leadId={lead.id} onClose={() => setAdding(false)} />}
      {confirmDelete && (
        <ConfirmDialog
          title="Delete this lead?"
          message={`${lead.name} and all their follow-ups will be permanently removed. This can’t be undone.`}
          confirmLabel="Delete lead"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            deleteLead(lead.id);
            toast(`${lead.name} deleted`);
            navigate('/leads', { replace: true });
          }}
        />
      )}
    </div>
  );
}
