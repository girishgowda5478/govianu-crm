import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import LeadFormModal from '../components/leads/LeadFormModal';
import ToastStack from '../components/common/ToastStack';

const UiContext = createContext(null);

export function UiProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [leadForm, setLeadForm] = useState({ open: false, lead: null, onSaved: null });
  const counter = useRef(0);

  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const toast = useCallback(
    (message, tone = 'success') => {
      counter.current += 1;
      const id = counter.current;
      setToasts((t) => [...t.slice(-2), { id, message, tone }]);
      window.setTimeout(() => dismissToast(id), 3200);
    },
    [dismissToast],
  );

  // openLeadForm() for a new lead, openLeadForm(lead) to edit.
  const openLeadForm = useCallback((lead = null, onSaved = null) => {
    setLeadForm({ open: true, lead, onSaved });
  }, []);

  const closeLeadForm = useCallback(() => setLeadForm({ open: false, lead: null, onSaved: null }), []);

  const value = useMemo(() => ({ toast, openLeadForm }), [toast, openLeadForm]);

  return (
    <UiContext.Provider value={value}>
      {children}
      {leadForm.open && (
        <LeadFormModal
          lead={leadForm.lead}
          onClose={closeLeadForm}
          onSaved={(saved) => {
            leadForm.onSaved?.(saved);
            closeLeadForm();
          }}
        />
      )}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </UiContext.Provider>
  );
}

export const useUi = () => {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('useUi must be used inside <UiProvider>');
  return ctx;
};
