import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { StatusBadge, PlatformBadge } from '../common/Badges';
import Avatar from '../common/Avatar';
import { formatDate, relativeDay, todayISO } from '../../utils/helpers';

const COLUMNS = [
  { key: 'name', label: 'Customer' },
  { key: 'phone', label: 'Phone', sortable: false },
  { key: 'project', label: 'Project & platform' },
  { key: 'source', label: 'Source' },
  { key: 'status', label: 'Status' },
  { key: 'assignedTo', label: 'Assigned to' },
  { key: 'followUp', label: 'Next follow-up' },
];

export default function LeadTable({ rows, projectById, nextFollowUpByLead, sort, onSort, onEdit, onDelete }) {
  const today = todayISO();

  const SortIcon = ({ col }) => {
    if (sort.key !== col) return <ArrowUpDown size={13} className="sort-icon" />;
    return sort.dir === 'asc' ? <ArrowUp size={13} className="sort-icon active" /> : <ArrowDown size={13} className="sort-icon active" />;
  };

  return (
    <div className="table-wrap">
      <table className="table lead-table">
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th key={c.key} scope="col" className={c.key === 'source' ? 'col-source' : undefined}>
                {c.sortable === false ? (
                  c.label
                ) : (
                  <button type="button" className="th-sort" onClick={() => onSort(c.key)}>
                    {c.label}
                    <SortIcon col={c.key} />
                  </button>
                )}
              </th>
            ))}
            <th scope="col" className="th-actions">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((l) => {
            const fu = nextFollowUpByLead[l.id];
            const overdue = fu && fu < today;
            return (
              <tr key={l.id}>
                <td data-label="Customer">
                  <Link to={`/leads/${l.id}`} className="cell-person">
                    <Avatar name={l.name} size={34} />
                    <span>
                      <span className="cell-name">{l.name}</span>
                      <span className="cell-sub">{l.email}</span>
                    </span>
                  </Link>
                </td>
                <td data-label="Phone" className="nowrap tabular">
                  <a href={`tel:${l.phone}`} className="cell-phone">{l.phone}</a>
                </td>
                <td data-label="Project">
                  <span className="cell-name cell-project">{projectById[l.projectId]?.name || '—'}</span>
                  <PlatformBadge platformId={l.platformId} short />
                </td>
                <td data-label="Source" className="col-source">{l.source}</td>
                <td data-label="Status">
                  <StatusBadge status={l.status} />
                </td>
                <td data-label="Assigned to" className="nowrap">{l.assignedTo}</td>
                <td data-label="Next follow-up" className="nowrap">
                  {fu ? (
                    <span className={overdue ? 'text-danger' : fu === today ? 'text-warn' : ''}>
                      {formatDate(fu, { day: 'numeric', month: 'short' })}
                      <span className="cell-sub">{relativeDay(fu)}</span>
                    </span>
                  ) : (
                    <span className="muted">Not scheduled</span>
                  )}
                </td>
                <td className="td-actions">
                  <div className="row-actions">
                    <Link to={`/leads/${l.id}`} className="icon-btn" aria-label={`View ${l.name}`} title="View details">
                      <Eye size={16} />
                    </Link>
                    <button type="button" className="icon-btn" onClick={() => onEdit(l)} aria-label={`Edit ${l.name}`} title="Edit lead">
                      <Pencil size={16} />
                    </button>
                    <button type="button" className="icon-btn icon-btn-danger" onClick={() => onDelete(l)} aria-label={`Delete ${l.name}`} title="Delete lead">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
