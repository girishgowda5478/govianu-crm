import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Global styles first so page-level styles can build on them.
import './styles/global.css';
import './styles/layout.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
