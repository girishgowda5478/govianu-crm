import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Columns3, CalendarClock, Building2, X } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { PLATFORMS } from '../../data/constants';
import { todayISO } from '../../utils/helpers';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/leads', label: 'Leads', icon: Users },
  { to: '/pipeline', label: 'Pipeline', icon: Columns3 },
  { to: '/follow-ups', label: 'Follow-ups', icon: CalendarClock, badge: 'overdue' },
  { to: '/projects', label: 'Projects', icon: Building2 },
];

export default function Sidebar({ open, onClose }) {
  const { leads, followUps } = useCrm();
  const navigate = useNavigate();
  const location = useLocation();
  const today = todayISO();
  const overdue = followUps.filter((f) => f.status === 'Pending' && f.date < today).length;
  const activePlatform =
    location.pathname === '/leads' ? new URLSearchParams(location.search).get('platform') : null;

  const goPlatform = (id) => {
    navigate(`/leads?platform=${id}`);
    onClose();
  };

  return (
    <>
      <div className={`sidebar-scrim${open ? ' is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar${open ? ' is-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <span className="brand-mark" aria-hidden="true">G</span>
          <div className="brand-text">
            <span className="brand-name">Govianu CRM</span>
            <span className="brand-sub">Group sales workspace</span>
          </div>
          <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
              {badge === 'overdue' && overdue > 0 && (
                <span className="nav-badge" title={`${overdue} overdue follow-ups`}>
                  {overdue}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-section">
          <p className="sidebar-heading">Business platforms</p>
          {PLATFORMS.map((p) => {
            const count = leads.filter((l) => l.platformId === p.id).length;
            return (
              <button
                key={p.id}
                type="button"
                className={`platform-link${activePlatform === p.id ? ' active' : ''}`}
                style={{ '--platform-color': p.color }}
                onClick={() => goPlatform(p.id)}
              >
                <span className="platform-swatch" />
                <span className="platform-link-name">{p.name}</span>
                <span className="platform-link-count">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="sidebar-footer">
          <span className="avatar avatar-sidebar">GW</span>
          <div>
            <p className="sidebar-user">Govianu Wealth Mgmt.</p>
            <p className="sidebar-user-sub">Demo workspace</p>
          </div>
        </div>
      </aside>
    </>
  );
}
