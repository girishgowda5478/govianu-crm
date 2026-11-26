import { STAGE_COLORS, getPlatform } from '../../data/constants';

export function StatusBadge({ status }) {
  const color = STAGE_COLORS[status] || '#8A94A6';
  return (
    <span className="badge" style={{ '--badge-color': color }}>
      <span className="badge-dot" />
      {status}
    </span>
  );
}

export function PlatformBadge({ platformId, short = false }) {
  const p = getPlatform(platformId);
  if (!p) return <span className="muted">—</span>;
  return (
    <span className="platform-tag" style={{ '--platform-color': p.color }} title={p.name}>
      <span className="platform-swatch" />
      {short ? p.short : p.name}
    </span>
  );
}

export function FollowUpStatusBadge({ status, overdue }) {
  const tone = overdue ? 'overdue' : status.toLowerCase();
  return <span className={`fu-status fu-status-${tone}`}>{overdue ? 'Overdue' : status}</span>;
}
