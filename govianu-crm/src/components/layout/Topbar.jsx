import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, Plus, Bell, RotateCcw, ChevronDown } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { useUi } from '../../context/UiContext';
import ConfirmDialog from '../common/ConfirmDialog';
import { todayISO } from '../../utils/helpers';

export default function Topbar({ onMenu }) {
  const { followUps, resetDemoData } = useCrm();
  const { openLeadForm, toast } = useUi();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const menuRef = useRef(null);

  const today = todayISO();
  const dueCount = followUps.filter((f) => f.status === 'Pending' && f.date <= today).length;

  // Keep the box in step with the Leads page search.
  useEffect(() => {
    if (location.pathname === '/leads') setQuery(new URLSearchParams(location.search).get('q') || '');
  }, [location]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const close = (e) => !menuRef.current?.contains(e.target) && setMenuOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuOpen]);

  const submit = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/leads?q=${encodeURIComponent(q)}` : '/leads');
  };

  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu">
        <Menu size={20} />
      </button>

      <form className="topbar-search" onSubmit={submit} role="search">
        <Search size={16} className="search-icon" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search leads by name, phone or email"
          aria-label="Search leads"
        />
      </form>

      <div className="topbar-actions">
        <button type="button" className="btn btn-primary btn-add" onClick={() => openLeadForm()}>
          <Plus size={16} />
          <span>Add lead</span>
        </button>

        <button
          type="button"
          className="icon-btn bell-btn"
          onClick={() => navigate('/follow-ups?tab=today')}
          aria-label={`${dueCount} follow-ups due today or overdue`}
          title="Follow-ups due today or overdue"
        >
          <Bell size={19} />
          {dueCount > 0 && <span className="bell-count">{dueCount}</span>}
        </button>

        <div className="user-menu" ref={menuRef}>
          <button type="button" className="user-btn" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-haspopup="menu">
            <span className="avatar avatar-sm">SM</span>
            <span className="user-name">Sales manager</span>
            <ChevronDown size={15} />
          </button>
          {menuOpen && (
            <div className="dropdown" role="menu">
              <button
                type="button"
                role="menuitem"
                className="dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  setConfirmReset(true);
                }}
              >
                <RotateCcw size={15} />
                Reset demo data
              </button>
            </div>
          )}
        </div>
      </div>

      {confirmReset && (
        <ConfirmDialog
          title="Reset demo data?"
          message="This replaces all leads, follow-ups and projects in this browser with the original sample data. Changes you have made will be lost."
          confirmLabel="Reset data"
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            resetDemoData();
            setConfirmReset(false);
            toast('Demo data reset');
          }}
        />
      )}
    </header>
  );
}
