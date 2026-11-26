import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CalendarClock, Plus } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { useUi } from '../context/UiContext';
import PageHeader from '../components/common/PageHeader';
import Avatar from '../components/common/Avatar';
import { EMPLOYEES, PLATFORMS, STAGES, STAGE_COLORS, getPlatform } from '../data/constants';
import { formatDate, formatINR, todayISO } from '../utils/helpers';
import '../styles/pipeline.css';

export default function Pipeline() {
  const { leads, projectById, nextFollowUpByLead, updateLeadStatus } = useCrm();
  const { toast, openLeadForm } = useUi();
  const [platform, setPlatform] = useState('');
  const [owner, setOwner] = useState('');
  const [dragId, setDragId] = useState(null);
  const [overStage, setOverStage] = useState(null);
  const today = todayISO();

  const visible = useMemo(
    () => leads.filter((l) => (!platform || l.platformId === platform) && (!owner || l.assignedTo === owner)),
    [leads, platform, owner],
  );

  const columns = useMemo(
    () =>
      STAGES.map((stage) => {
        const items = visible
          .filter((l) => l.status === stage)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        const value = items.reduce((sum, l) => sum + (l.budget || 0), 0);
        return { stage, items, value };
      }),
    [visible],
  );

  const move = (lead, stage) => {
    if (!stage || lead.status === stage) return;
    updateLeadStatus(lead.id, stage);
    toast(`${lead.name} moved to ${stage}`);
  };

  const shift = (lead, dir) => move(lead, STAGES[STAGES.indexOf(lead.status) + dir]);

  const open = visible.filter((l) => l.status !== 'Converted' && l.status !== 'Lost');
  const openValue = open.reduce((s, l) => s + (l.budget || 0), 0);

  return (
    <div className="page page-wide">
      <PageHeader
        title="Lead pipeline"
        description={`${open.length} open leads worth ${formatINR(openValue)} in stated budgets. Drag a card, or use the arrows, to move it between stages.`}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => openLeadForm()}>
            <Plus size={16} />
            Add lead
          </button>
        }
      />

      <div className="pipeline-toolbar">
        <div className="chip-group" role="group" aria-label="Filter by platform">
          <button type="button" className={`chip${!platform ? ' active' : ''}`} onClick={() => setPlatform('')}>
            All platforms
          </button>
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`chip chip-platform${platform === p.id ? ' active' : ''}`}
              style={{ '--platform-color': p.color }}
              onClick={() => setPlatform(platform === p.id ? '' : p.id)}
            >
              <span className="platform-swatch" />
              {p.short}
            </button>
          ))}
        </div>
        <select className="input pipeline-owner" value={owner} onChange={(e) => setOwner(e.target.value)} aria-label="Filter by employee">
          <option value="">Everyone</option>
          {EMPLOYEES.map((e) => (
            <option key={e}>{e}</option>
          ))}
        </select>
      </div>

      <div className="board" aria-label="Pipeline board">
        {columns.map(({ stage, items, value }) => (
          <section
            key={stage}
            className={`column${overStage === stage ? ' is-over' : ''}`}
            style={{ '--stage-color': STAGE_COLORS[stage] }}
            onDragOver={(e) => {
              e.preventDefault();
              if (overStage !== stage) setOverStage(stage);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOverStage(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              const lead = leads.find((l) => l.id === (e.dataTransfer.getData('text/plain') || dragId));
              if (lead) move(lead, stage);
              setOverStage(null);
              setDragId(null);
            }}
            aria-label={`${stage}: ${items.length} leads`}
          >
            <header className="column-header">
              <span className="column-title">
                <span className="column-dot" />
                {stage}
              </span>
              <span className="column-count">{items.length}</span>
            </header>
            <p className="column-value">{value ? formatINR(value) : 'No budget data'}</p>

            <div className="column-body">
              {items.length === 0 && <p className="column-empty">Drop leads here</p>}
              {items.map((l) => {
                const fu = nextFollowUpByLead[l.id];
                const p = getPlatform(l.platformId);
                const idx = STAGES.indexOf(l.status);
                return (
                  <article
                    key={l.id}
                    className={`deal${dragId === l.id ? ' is-dragging' : ''}`}
                    style={{ '--platform-color': p?.color }}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', l.id);
                      e.dataTransfer.effectAllowed = 'move';
                      setDragId(l.id);
                    }}
                    onDragEnd={() => {
                      setDragId(null);
                      setOverStage(null);
                    }}
                  >
                    <Link to={`/leads/${l.id}`} className="deal-name">
                      {l.name}
                    </Link>
                    <p className="deal-project">{projectById[l.projectId]?.name}</p>
                    <div className="deal-meta">
                      <span className="deal-platform">{p?.short}</span>
                      {l.budget ? <span className="deal-budget">{formatINR(l.budget)}</span> : null}
                    </div>
                    <footer className="deal-footer">
                      <span className="deal-owner" title={l.assignedTo}>
                        <Avatar name={l.assignedTo} size={22} />
                        {l.assignedTo.split(' ')[0]}
                      </span>
                      {fu && (
                        <span className={`deal-fu${fu < today ? ' is-overdue' : fu === today ? ' is-today' : ''}`} title="Next follow-up">
                          <CalendarClock size={13} />
                          {formatDate(fu, { day: 'numeric', month: 'short' })}
                        </span>
                      )}
                    </footer>
                    <div className="deal-move">
                      <button type="button" className="icon-btn icon-btn-xs" onClick={() => shift(l, -1)} disabled={idx === 0} aria-label={`Move ${l.name} to ${STAGES[idx - 1] || 'previous stage'}`} title={STAGES[idx - 1] ? `Move to ${STAGES[idx - 1]}` : undefined}>
                        <ChevronLeft size={15} />
                      </button>
                      <select className="deal-stage-select" value={l.status} onChange={(e) => move(l, e.target.value)} aria-label={`Stage for ${l.name}`}>
                        {STAGES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <button type="button" className="icon-btn icon-btn-xs" onClick={() => shift(l, 1)} disabled={idx === STAGES.length - 1} aria-label={`Move ${l.name} to ${STAGES[idx + 1] || 'next stage'}`} title={STAGES[idx + 1] ? `Move to ${STAGES[idx + 1]}` : undefined}>
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
