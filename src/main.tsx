
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { adminDataService } from './services/adminDataService';
import { affiliateOSPublicService } from './services/affiliateOSPublicService';

// A failed content image must not leave a broken-image icon. Preserve the
// original alt text and mark the failure so browser QA still rejects it.
document.addEventListener('error', (event) => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement) || !img.closest('#root')) return;
  if (img.width <= 1 && img.height <= 1 && img.getAttribute('width') === '1') return;
  if (img.dataset.imageFailed) { img.style.visibility = 'hidden'; return; }
  img.dataset.imageFailed = img.currentSrc || img.src || 'missing source';
  img.removeAttribute('srcset');
  img.removeAttribute('sizes');
  img.src = '/images/image-unavailable.svg';
}, true);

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
