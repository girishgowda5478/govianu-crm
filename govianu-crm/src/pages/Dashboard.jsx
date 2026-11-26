import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, UserPlus, CalendarCheck, BadgeCheck, CalendarClock, Inbox } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { useUi } from '../context/UiContext';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/dashboard/StatCard';
import ConversionChart from '../components/dashboard/ConversionChart';
import PlatformBreakdown from '../components/dashboard/PlatformBreakdown';
import { StatusBadge, PlatformBadge } from '../components/common/Badges';
import Avatar from '../components/common/Avatar';
import EmptyState from '../components/common/EmptyState';
import { addDays, formatDate, relativeDay, toISODate, todayISO } from '../utils/helpers';
import '../styles/dashboard.css';
import '../styles/followups.css';

export default function Dashboard() {
  const { leads, followUps, leadById, projectById } = useCrm();
  const { openLeadForm } = useUi();
  const navigate = useNavigate();
  const today = todayISO();

  const stats = useMemo(() => {
    const weekAgo = addDays(-7);
    const pending = followUps.filter((f) => f.status === 'Pending');
    const converted = leads.filter((l) => l.status === 'Converted').length;
    return {
      total: leads.length,
      thisWeek: leads.filter((l) => new Date(l.createdAt) >= weekAgo).length,
      newLeads: leads.filter((l) => l.status === 'New').length,
      dueToday: pending.filter((f) => f.date === today).length,
      overdue: pending.filter((f) => f.date < today).length,
      converted,
      rate: leads.length ? Math.round((converted / leads.length) * 100) : 0,
    };
  }, [leads, followUps, today]);

  const recent = useMemo(
    () => [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
    [leads],
  );

  const upcoming = useMemo(() => {
    const limit = toISODate(addDays(7));
    return followUps
      .filter((f) => f.status === 'Pending' && f.date <= limit && leadById[f.leadId])
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 7);
  }, [followUps, leadById]);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <div className="page">
      <PageHeader
        title={`${greeting}, team`}
        description={`${formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}. ${stats.dueToday} follow-ups due today${stats.overdue ? ` and ${stats.overdue} overdue` : ''}.`}
        actions={
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/follow-ups?tab=today')}>
            <CalendarClock size={16} />
            Today’s follow-ups
          </button>
        }
      />

      <section className="stat-grid" aria-label="Key numbers">
        <StatCard icon={Users} label="Total leads" value={stats.total} note={`${stats.thisWeek} added this week`} onClick={() => navigate('/leads')} />
        <StatCard icon={UserPlus} label="New leads" value={stats.newLeads} note="Awaiting first contact" tone="violet" onClick={() => navigate('/leads?status=New')} />
        <StatCard
          icon={CalendarCheck}
          label="Follow-ups due today"
          value={stats.dueToday}
          note={stats.overdue ? `${stats.overdue} overdue` : 'Nothing overdue'}
          tone={stats.overdue ? 'amber' : 'teal'}
          onClick={() => navigate('/follow-ups?tab=today')}
        />
        <StatCard icon={BadgeCheck} label="Converted leads" value={stats.converted} note={`${stats.rate}% conversion rate`} tone="green" onClick={() => navigate('/leads?status=Converted')} />
      </section>

      <section className="dash-grid">
        <article className="card card-chart">
          <header className="card-header">
            <h2 className="card-title">Lead conversion</h2>
            <Link to="/pipeline" className="card-link">Open pipeline</Link>
          </header>
          <ConversionChart leads={leads} />
        </article>

        <article className="card">
          <header className="card-header">
            <h2 className="card-title">Leads by platform</h2>
          </header>
          <PlatformBreakdown leads={leads} />
        </article>

        <article className="card card-recent">
          <header className="card-header">
            <h2 className="card-title">Recent enquiries</h2>
            <Link to="/leads" className="card-link">View all leads</Link>
          </header>
          {recent.length === 0 ? (
            <EmptyState icon={Inbox} title="No enquiries yet" text="New leads from all four platforms will appear here." action={<button type="button" className="btn btn-primary" onClick={() => openLeadForm()}>Add lead</button>} />
          ) : (
            <ul className="recent-list">
              {recent.map((l) => (
                <li key={l.id}>
                  <Link to={`/leads/${l.id}`} className="recent-row">
                    <Avatar name={l.name} size={36} />
                    <span className="recent-main">
                      <span className="recent-name">{l.name}</span>
                      <span className="recent-sub">{projectById[l.projectId]?.name || 'No project'}</span>
                    </span>
                    <span className="recent-meta">
                      <PlatformBadge platformId={l.platformId} short />
                      <span className="recent-date">{formatDate(l.createdAt.slice(0, 10), { day: 'numeric', month: 'short' })}</span>
                    </span>
                    <StatusBadge status={l.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="card">
          <header className="card-header">
            <h2 className="card-title">Upcoming follow-ups</h2>
            <Link to="/follow-ups" className="card-link">Manage</Link>
          </header>
          {upcoming.length === 0 ? (
            <EmptyState icon={CalendarCheck} title="You’re all caught up" text="No follow-ups in the next 7 days." />
          ) : (
            <ul className="fu-mini-list">
              {upcoming.map((f) => {
                const lead = leadById[f.leadId];
                const overdue = f.date < today;
                return (
                  <li key={f.id}>
                    <Link to={`/leads/${lead.id}`} className="fu-mini">
                      <span className={`fu-date${overdue ? ' is-overdue' : f.date === today ? ' is-today' : ''}`}>
                        <span className="fu-date-day">{formatDate(f.date, { day: 'numeric' })}</span>
                        <span className="fu-date-month">{formatDate(f.date, { month: 'short' })}</span>
                      </span>
                      <span className="fu-mini-main">
                        <span className="fu-mini-name">{lead.name}</span>
                        <span className="fu-mini-sub">
                          {f.type}: {f.notes}
                        </span>
                      </span>
                      <span className={`fu-when${overdue ? ' is-overdue' : ''}`}>{relativeDay(f.date)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </section>
    </div>
  );
}
