
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { adminDataService } from './services/adminDataService';
import { affiliateOSPublicService } from './services/affiliateOSPublicService';

Promise.all([adminDataService.init(), affiliateOSPublicService.init()]).then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
