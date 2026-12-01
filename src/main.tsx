
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App, {preloadPublicRoute} from './App.tsx';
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
const mount=()=>createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>,
);
// Keep the already-rendered semantic article visible while its route loads.
// Home is eager; admin and unrecognized URLs retain their normal behavior.
if(document.querySelector('#root [data-static-page]')&&window.location.pathname!=='/'){
  void preloadPublicRoute(window.location.pathname,window.location.search).then(mount,mount);
}else mount();

// Resolve independent configuration requests separately so one slow API
// cannot delay the other's settings update. Neither blocks the first paint.
const notify=()=>window.dispatchEvent(new Event('public-settings-ready'));
void adminDataService.init().then(notify,notify);
void affiliateOSPublicService.init().then(notify,notify);
