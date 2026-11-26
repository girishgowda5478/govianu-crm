import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CrmProvider } from './context/CrmContext';
import { UiProvider } from './context/UiContext';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import LeadDetails from './pages/LeadDetails';
import Pipeline from './pages/Pipeline';
import FollowUps from './pages/FollowUps';
import Projects from './pages/Projects';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <CrmProvider>
      <BrowserRouter>
        <UiProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="leads" element={<Leads />} />
              <Route path="leads/:id" element={<LeadDetails />} />
              <Route path="pipeline" element={<Pipeline />} />
              <Route path="follow-ups" element={<FollowUps />} />
              <Route path="projects" element={<Projects />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </UiProvider>
      </BrowserRouter>
    </CrmProvider>
  );
}
