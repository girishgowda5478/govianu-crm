import { Link } from 'react-router-dom';
import { Check, Pencil, Trash2, Phone, MessageCircle, Users, MapPin, Mail } from 'lucide-react';
import { FollowUpStatusBadge, PlatformBadge } from '../common/Badges';
import { FOLLOWUP_STATUSES } from '../../data/constants';
import { formatDate, relativeDay, todayISO } from '../../utils/helpers';

const TYPE_ICONS = { Call: Phone, WhatsApp: MessageCircle, Meeting: Users, 'Site visit': MapPin, Email: Mail };

export default function FollowUpItem({ followUp, lead, showLead = true, onComplete, onStatus, onEdit, onDelete }) {
  const today = todayISO();
  const overdue = followUp.status === 'Pending' && followUp.date < today;
  const isToday = followUp.status === 'Pending' && followUp.date === today;
  const Icon = TYPE_ICONS[followUp.type] || Phone;

  return (
    <li className={`fu-item fu-${followUp.status.toLowerCase()}${overdue ? ' is-overdue' : ''}`}>
      <span className={`fu-date${overdue ? ' is-overdue' : isToday ? ' is-today' : ''}`}>
        <span className="fu-date-day">{formatDate(followUp.date, { day: 'numeric' })}</span>
        <span className="fu-date-month">{formatDate(followUp.date, { month: 'short' })}</span>
      </span>

      <div className="fu-body">
        <div className="fu-top">
          {showLead && lead && (
            <Link to={`/leads/${lead.id}`} className="fu-lead">
              {lead.name}
            </Link>
          )}
          <span className="fu-type">
            <Icon size={14} />
            {followUp.type}
          </span>
          {showLead && lead && <PlatformBadge platformId={lead.platformId} short />}
        </div>
        <p className="fu-notes">{followUp.notes}</p>
        <p className="fu-meta">
          {followUp.status === 'Pending' ? relativeDay(followUp.date) : formatDate(followUp.date)}
          {showLead && lead && <span className="fu-owner">{lead.assignedTo}</span>}
        </p>
      </div>

      <div className="fu-actions">
        <FollowUpStatusBadge status={followUp.status} overdue={overdue} />
        <div className="fu-buttons">
          {followUp.status === 'Pending' && (
            <button type="button" className="btn btn-sm btn-success" onClick={() => onComplete(followUp)}>
              <Check size={14} />
              Mark done
            </button>
          )}
          <select
            className="input input-sm"
            value={followUp.status}
            onChange={(e) => onStatus(followUp, e.target.value)}
            aria-label="Update follow-up status"
          >
            {FOLLOWUP_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button type="button" className="icon-btn" onClick={() => onEdit(followUp)} aria-label="Edit follow-up" title="Edit notes, date or type">
            <Pencil size={15} />
          </button>
          <button type="button" className="icon-btn icon-btn-danger" onClick={() => onDelete(followUp)} aria-label="Delete follow-up" title="Delete follow-up">
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </li>
  );
}
