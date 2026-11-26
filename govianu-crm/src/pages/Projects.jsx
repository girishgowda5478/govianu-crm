import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Users, Inbox, X } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { useUi } from '../context/UiContext';
import PageHeader from '../components/common/PageHeader';
import { StatusBadge } from '../components/common/Badges';
import Avatar from '../components/common/Avatar';
import EmptyState from '../components/common/EmptyState';
import { PLATFORMS, STAGES, getPlatform } from '../data/constants';
import { formatDate, formatINR } from '../utils/helpers';
import '../styles/projects.css';

export default function Projects() {
  const { projects, leads, nextFollowUpByLead } = useCrm();
  const { openLeadForm } = useUi();
  const [params, setParams] = useSearchParams();
  const platform = params.get('platform') || '';
  const selectedId = params.get('project') || '';
  const panelRef = useRef(null);

  const setParam = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const stats = useMemo(() => {
    const map = {};
    projects.forEach((p) => {
      const mine = leads.filter((l) => l.projectId === p.id);
      map[p.id] = {
        total: mine.length,
        open: mine.filter((l) => l.status !== 'Converted' && l.status !== 'Lost').length,
        converted: mine.filter((l) => l.status === 'Converted').length,
      };
    });
    return map;
  }, [projects, leads]);

  const shown = projects.filter((p) => !platform || p.platformId === platform);
  const selected = projects.find((p) => p.id === selectedId);
  const enquiries = useMemo(
    () =>
      leads
        .filter((l) => l.projectId === selectedId)
        .sort((a, b) => STAGES.indexOf(a.status) - STAGES.indexOf(b.status) || b.createdAt.localeCompare(a.createdAt)),
    [leads, selectedId],
  );

  useEffect(() => {
    if (selected) panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="page">
      <PageHeader title="Projects" description="Every project across the four platforms, with the customer enquiries linked to it. Select a project to see its enquiries." />

      <div className="chip-group project-filter" role="group" aria-label="Filter by platform">
        <button type="button" className={`chip${!platform ? ' active' : ''}`} onClick={() => setParam({ platform: '' })}>
          All platforms
        </button>
        {PLATFORMS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`chip chip-platform${platform === p.id ? ' active' : ''}`}
            style={{ '--platform-color': p.color }}
            onClick={() => setParam({ platform: platform === p.id ? '' : p.id })}
          >
            <span className="platform-swatch" />
            {p.short}
          </button>
        ))}
      </div>

      <div className="project-grid">
        {shown.map((p) => {
          const plat = getPlatform(p.platformId);
          const s = stats[p.id];
          const conv = s.total ? Math.round((s.converted / s.total) * 100) : 0;
          return (
            <button
              key={p.id}
              type="button"
              className={`project-card${selectedId === p.id ? ' active' : ''}`}
              style={{ '--platform-color': plat.color }}
              onClick={() => setParam({ project: selectedId === p.id ? '' : p.id })}
              aria-pressed={selectedId === p.id}
            >
              <span className="project-band" />
              <span className="project-top">
                <span className="project-platform">{plat.name}</span>
                <span className="project-status">{p.status}</span>
              </span>
              <span className="project-name">{p.name}</span>
              <span className="project-loc">
                <MapPin size={14} /> {p.location}
              </span>
              <span className="project-desc">{p.description}</span>
              <span className="project-foot">
                <span className="project-kpi">
                  <strong>{s.total}</strong> enquiries
                </span>
                <span className="project-kpi">
                  <strong>{s.open}</strong> open
                </span>
                <span className="project-kpi">
                  <strong>{conv}%</strong> converted
                </span>
              </span>
              <span className="project-meta">
                {p.category}
                {p.priceFrom ? `, from ${formatINR(p.priceFrom)}` : ''}
              </span>
            </button>
          );
        })}
      </div>

      {selected && (
        <section className="card project-panel" ref={panelRef} aria-label={`Enquiries for ${selected.name}`}>
          <header className="card-header">
            <div>
              <h2 className="card-title">Enquiries for {selected.name}</h2>
              <p className="muted small">
                {enquiries.length} customers linked to this project
              </p>
            </div>
            <div className="panel-actions">
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => openLeadForm({ projectId: selected.id, platformId: selected.platformId })}>
                <Users size={14} /> Add enquiry
              </button>
              <button type="button" className="icon-btn" onClick={() => setParam({ project: '' })} aria-label="Close enquiries">
                <X size={17} />
              </button>
            </div>
          </header>
          {enquiries.length === 0 ? (
            <EmptyState icon={Inbox} title="No enquiries for this project yet" text="Add an enquiry to link a customer to this project." />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Customer</th>
                    <th scope="col">Status</th>
                    <th scope="col">Source</th>
                    <th scope="col">Assigned to</th>
                    <th scope="col">Budget</th>
                    <th scope="col">Next follow-up</th>
                  </tr>
                </thead>
                <tbody>
                  {enquiries.map((l) => (
                    <tr key={l.id}>
                      <td data-label="Customer">
                        <Link to={`/leads/${l.id}`} className="cell-person">
                          <Avatar name={l.name} size={30} />
                          <span>
                            <span className="cell-name">{l.name}</span>
                            <span className="cell-sub">{l.phone}</span>
                          </span>
                        </Link>
                      </td>
                      <td data-label="Status"><StatusBadge status={l.status} /></td>
                      <td data-label="Source">{l.source}</td>
                      <td data-label="Assigned to">{l.assignedTo}</td>
                      <td data-label="Budget" className="tabular">{formatINR(l.budget)}</td>
                      <td data-label="Next follow-up">{nextFollowUpByLead[l.id] ? formatDate(nextFollowUpByLead[l.id], { day: 'numeric', month: 'short' }) : <span className="muted">Not scheduled</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
