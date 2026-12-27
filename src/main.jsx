import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Development only, so the tracker is left out of the public download.
if (import.meta.env.DEV) {
  import('./utils/errorTracker').then(({ errorTracker }) => {
    errorTracker.init();
    // Give images time to load before listing the missing ones.
    setTimeout(() => errorTracker.logSummary(), 5000);
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
