import { Search, X } from 'lucide-react';
import { EMPLOYEES, PLATFORMS, SOURCES, STAGES } from '../../data/constants';

export default function LeadFilters({ values, onChange, onClear, activeCount }) {
  const field = (key) => ({
    value: values[key] || '',
    onChange: (e) => onChange(key, e.target.value),
  });

  return (
    <div className="filters">
      <div className="filter-search">
        <Search size={16} className="search-icon" />
        <input type="search" className="input" placeholder="Search name, phone, email or project" aria-label="Search leads" {...field('q')} />
      </div>
      <select className="input" aria-label="Filter by status" {...field('status')}>
        <option value="">All statuses</option>
        {STAGES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <select className="input" aria-label="Filter by source" {...field('source')}>
        <option value="">All sources</option>
        {SOURCES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <select className="input" aria-label="Filter by assigned employee" {...field('assigned')}>
        <option value="">All employees</option>
        {EMPLOYEES.map((e) => (
          <option key={e}>{e}</option>
        ))}
      </select>
      <select className="input" aria-label="Filter by platform" {...field('platform')}>
        <option value="">All platforms</option>
        {PLATFORMS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.short}
          </option>
        ))}
      </select>
      {activeCount > 0 && (
        <button type="button" className="btn btn-ghost btn-clear" onClick={onClear}>
          <X size={15} />
          Clear filters
        </button>
      )}
    </div>
  );
}
