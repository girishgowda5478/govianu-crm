import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { buildSampleData } from '../data/sampleData';
import { uid } from '../utils/helpers';

const STORAGE_KEY = 'govianu-crm:v1';
const CrmContext = createContext(null);

const isValidState = (s) =>
  s && Array.isArray(s.leads) && Array.isArray(s.followUps) && Array.isArray(s.projects);

const loadState = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidState(parsed)) return parsed;
    }
  } catch {
    // Storage blocked or corrupted: fall back to sample data.
  }
  return buildSampleData();
};

const byDate = (a, b) => a.date.localeCompare(b.date);

// Keeps the lead's "next follow-up date" (from the lead form) in step with
// the follow-ups list, which is the single source of truth.
const syncNextFollowUp = (followUps, leadId, date) => {
  if (!date) return followUps;
  const pending = followUps.filter((f) => f.leadId === leadId && f.status === 'Pending').sort(byDate);
  if (pending[0]?.date === date) return followUps;
  if (pending[0]) {
    return followUps.map((f) => (f.id === pending[0].id ? { ...f, date } : f));
  }
  return [
    ...followUps,
    {
      id: uid('fu'),
      leadId,
      date,
      type: 'Call',
      notes: 'Follow-up scheduled from the lead form.',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    },
  ];
};

export function CrmProvider({ children }) {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Quota exceeded or private mode: the app keeps working in memory.
    }
  }, [state]);

  // ---------- Leads ----------

  const addLead = useCallback((data, nextFollowUp) => {
    const now = new Date().toISOString();
    const lead = { ...data, id: uid('lead'), createdAt: now, updatedAt: now };
    setState((s) => ({
      ...s,
      leads: [lead, ...s.leads],
      followUps: syncNextFollowUp(s.followUps, lead.id, nextFollowUp),
    }));
    return lead;
  }, []);

  const updateLead = useCallback((id, data, nextFollowUp) => {
    setState((s) => ({
      ...s,
      leads: s.leads.map((l) => (l.id === id ? { ...l, ...data, updatedAt: new Date().toISOString() } : l)),
      followUps: syncNextFollowUp(s.followUps, id, nextFollowUp),
    }));
  }, []);

  const updateLeadStatus = useCallback((id, status) => {
    setState((s) => ({
      ...s,
      leads: s.leads.map((l) => (l.id === id ? { ...l, status, updatedAt: new Date().toISOString() } : l)),
    }));
  }, []);

  const deleteLead = useCallback((id) => {
    setState((s) => ({
      ...s,
      leads: s.leads.filter((l) => l.id !== id),
      followUps: s.followUps.filter((f) => f.leadId !== id),
    }));
  }, []);

  // ---------- Follow-ups ----------

  const addFollowUp = useCallback((data) => {
    const fu = { ...data, id: uid('fu'), status: data.status || 'Pending', createdAt: new Date().toISOString() };
    setState((s) => ({ ...s, followUps: [...s.followUps, fu] }));
    return fu;
  }, []);

  const updateFollowUp = useCallback((id, patch) => {
    setState((s) => ({
      ...s,
      followUps: s.followUps.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  }, []);

  const deleteFollowUp = useCallback((id) => {
    setState((s) => ({ ...s, followUps: s.followUps.filter((f) => f.id !== id) }));
  }, []);

  // ---------- Demo ----------

  const resetDemoData = useCallback(() => setState(buildSampleData()), []);

  // ---------- Derived data ----------

  const nextFollowUpByLead = useMemo(() => {
    const map = {};
    state.followUps
      .filter((f) => f.status === 'Pending')
      .forEach((f) => {
        if (!map[f.leadId] || f.date < map[f.leadId]) map[f.leadId] = f.date;
      });
    return map;
  }, [state.followUps]);

  const leadById = useMemo(() => Object.fromEntries(state.leads.map((l) => [l.id, l])), [state.leads]);
  const projectById = useMemo(
    () => Object.fromEntries(state.projects.map((p) => [p.id, p])),
    [state.projects],
  );

  const value = useMemo(
    () => ({
      ...state,
      leadById,
      projectById,
      nextFollowUpByLead,
      addLead,
      updateLead,
      updateLeadStatus,
      deleteLead,
      addFollowUp,
      updateFollowUp,
      deleteFollowUp,
      resetDemoData,
    }),
    [
      state,
      leadById,
      projectById,
      nextFollowUpByLead,
      addLead,
      updateLead,
      updateLeadStatus,
      deleteLead,
      addFollowUp,
      updateFollowUp,
      deleteFollowUp,
      resetDemoData,
    ],
  );

  return <CrmContext.Provider value={value}>{children}</CrmContext.Provider>;
}

export const useCrm = () => {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used inside <CrmProvider>');
  return ctx;
};
