import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './public-contrast.css';
import './resources-redesign.css';
import { adminDataService } from './services/adminDataService';
import { affiliateOSPublicService } from './services/affiliateOSPublicService';

// Render the shell immediately. Public settings and experiments are helpful
// enhancements, but they must never block the first paint or make the site
// look like it is still loading.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

void Promise.all([adminDataService.init(), affiliateOSPublicService.init()]).then(() => {
  window.dispatchEvent(new Event('public-settings-ready'));
});
