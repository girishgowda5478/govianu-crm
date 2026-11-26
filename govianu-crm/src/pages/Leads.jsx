import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Download, SearchX } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { useUi } from '../context/UiContext';
import PageHeader from '../components/common/PageHeader';
import LeadFilters from '../components/leads/LeadFilters';
import LeadTable from '../components/leads/LeadTable';
import Pagination from '../components/leads/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { STAGES, getPlatform } from '../data/constants';
import { downloadCSV, formatDate, todayISO } from '../utils/helpers';
import '../styles/leads.css';

const PAGE_SIZE = 10;
const FILTER_KEYS = ['q', 'status', 'source', 'assigned', 'platform'];

export default function Leads() {
  const { leads, projectById, nextFollowUpByLead, deleteLead } = useCrm();
  const { openLeadForm, toast } = useUi();
  const [params, setParams] = useSearchParams();
  const [toDelete, setToDelete] = useState(null);

  // Filters live in the URL so they survive refresh and can be shared.
  const filters = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || '']));
  const sort = { key: params.get('sort') || 'createdAt', dir: params.get('dir') || 'desc' };
  const page = Math.max(1, Number(params.get('page')) || 1);
  const activeCount = FILTER_KEYS.filter((k) => filters[k]).length;

  const update = (changes, resetPage = true) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (resetPage) next.delete('page');
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    const rows = leads.filter((l) => {
      if (filters.status && l.status !== filters.status) return false;
      if (filters.source && l.source !== filters.source) return false;
      if (filters.assigned && l.assignedTo !== filters.assigned) return false;
      if (filters.platform && l.platformId !== filters.platform) return false;
      if (q) {
        const project = projectById[l.projectId]?.name || '';
        const hay = `${l.name} ${l.email} ${project} ${l.notes || ''}`.toLowerCase();
        const phoneMatch = digits.length >= 3 && l.phone.replace(/\D/g, '').includes(digits);
        if (!hay.includes(q) && !phoneMatch) return false;
      }
      return true;
    });

    const val = (l) => {
      switch (sort.key) {
        case 'project':
          return projectById[l.projectId]?.name || '';
        case 'status':
          return STAGES.indexOf(l.status);
        case 'followUp':
          return nextFollowUpByLead[l.id] || '9999';
        default:
          return l[sort.key] ?? '';
      }
    };
    rows.sort((a, b) => {
      const A = val(a);
      const B = val(b);
      const cmp = typeof A === 'number' ? A - B : String(A).localeCompare(String(B));
      return sort.dir === 'asc' ? cmp : -cmp;
    });
    return rows;
  }, [leads, filters.q, filters.status, filters.source, filters.assigned, filters.platform, sort.key, sort.dir, projectById, nextFollowUpByLead]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSort = (key) => {
    const dir = sort.key === key && sort.dir === 'asc' ? 'desc' : 'asc';
    update({ sort: key, dir }, false);
  };

  const exportCSV = () => {
    const header = ['Name', 'Phone', 'Email', 'Platform', 'Project', 'Source', 'Status', 'Assigned to', 'Budget (INR)', 'Next follow-up', 'Created', 'Notes'];
    const rows = filtered.map((l) => [
      l.name,
      l.phone,
      l.email,
      getPlatform(l.platformId)?.name || '',
      projectById[l.projectId]?.name || '',
      l.source,
      l.status,
      l.assignedTo,
      l.budget ?? '',
      nextFollowUpByLead[l.id] || '',
      formatDate(l.createdAt.slice(0, 10)),
      l.notes || '',
    ]);
    downloadCSV(`govianu-leads-${todayISO()}.csv`, [header, ...rows]);
    toast(`Exported ${rows.length} leads`);
  };

  const platformName = filters.platform ? getPlatform(filters.platform)?.name : null;

  return (
    <div className="page">
      <PageHeader
        title={platformName ? `${platformName} leads` : 'Leads'}
        description={`${filtered.length} of ${leads.length} leads across all business platforms.`}
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={exportCSV} disabled={!filtered.length}>
              <Download size={16} />
              Export CSV
            </button>
            <button type="button" className="btn btn-primary" onClick={() => openLeadForm()}>
              <Plus size={16} />
              Add lead
            </button>
          </>
        }
      />

      <div className="card card-flush leads-card">
        <LeadFilters
          values={filters}
          activeCount={activeCount}
          onChange={(k, v) => update({ [k]: v })}
          onClear={() => update(Object.fromEntries(FILTER_KEYS.map((k) => [k, ''])))}
        />

        {pageRows.length ? (
          <>
            <LeadTable
              rows={pageRows}
              projectById={projectById}
              nextFollowUpByLead={nextFollowUpByLead}
              sort={sort}
              onSort={handleSort}
              onEdit={(l) => openLeadForm(l)}
              onDelete={setToDelete}
            />
            <Pagination page={safePage} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onPage={(p) => update({ page: p > 1 ? String(p) : '' }, false)} />
          </>
        ) : (
          <EmptyState
            icon={SearchX}
            title={leads.length ? 'No leads match these filters' : 'No leads yet'}
            text={leads.length ? 'Try a different search or clear the filters.' : 'Add your first lead to start tracking enquiries.'}
            action={
              leads.length ? (
                <button type="button" className="btn btn-secondary" onClick={() => update(Object.fromEntries(FILTER_KEYS.map((k) => [k, ''])))}>
                  Clear filters
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={() => openLeadForm()}>
                  Add lead
                </button>
              )
            }
          />
        )}
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Delete this lead?"
          message={`${toDelete.name} and all their follow-ups will be permanently removed. This can’t be undone.`}
          confirmLabel="Delete lead"
          onCancel={() => setToDelete(null)}
          onConfirm={() => {
            deleteLead(toDelete.id);
            toast(`${toDelete.name} deleted`);
            setToDelete(null);
          }}
        />
      )}
    </div>
  );
}
