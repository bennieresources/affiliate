import type { AffiliateOSMode, AffiliateOSOverview } from '../types/affiliateOS';
import { getAuthHeaders } from './adminDataService';

async function request(path: string, init: RequestInit = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(await getAuthHeaders()),
    ...(init.headers || {}),
  };
  const response = await fetch(path, { ...init, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = body?.hint || body?.error || response.statusText || 'Unknown server error';
    const error: any = new Error(`Affiliate OS request failed (${response.status}): ${detail}`);
    error.status = response.status;
    error.body = body;
    error.path = path;
    throw error;
  }
  return body;
}

export const affiliateOSService = {
  overview: () => request('/api/affiliate-os/overview') as Promise<AffiliateOSOverview>,
  evaluate: () => request('/api/affiliate-os/evaluate', { method: 'POST', body: '{}' }),
  runCycle: (dryRun = true) => request('/api/affiliate-os/cycle', { method: 'POST', body: JSON.stringify({ dryRun }) }),
  setFeatureMode: (featureKey: string, mode: AffiliateOSMode, manualOverride = false, reason = '') =>
    request('/api/affiliate-os/features/' + encodeURIComponent(featureKey), {
      method: 'PATCH',
      body: JSON.stringify({ mode, manualOverride, reason }),
    }),
  setKillSwitch: (switchKey: string, enabled: boolean) =>
    request('/api/affiliate-os/kill-switch', {
      method: 'POST',
      body: JSON.stringify({ switchKey, enabled }),
    }),
  recordAICitation: (input: { provider: string; query: string; url?: string; cited: boolean; notes?: string; observedAt?: string }) =>
    request('/api/affiliate-os/ai-citations', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateWorkItem: (queue: 'content' | 'programmatic' | 'experiments' | 'refresh', id: string, action: 'approve' | 'dismiss' | 'activate' | 'pause' | 'reopen' | 'promote') =>
    request('/api/affiliate-os/work/' + encodeURIComponent(queue) + '/' + encodeURIComponent(id), {
      method: 'POST',
      body: JSON.stringify({ action }),
    }),
  generateAIDraft: (id: string) =>
    request('/api/affiliate-os/content/' + encodeURIComponent(id) + '/generate-ai-draft', {
      method: 'POST',
      body: '{}',
    }),
};
