import type { AffiliateOSMode, AffiliateOSOverview } from '../types/affiliateOS';
import { getAuthHeaders } from './adminDataService';

async function request(path: string, init: RequestInit = {}) {
  const timeoutMs = path.endsWith('/overview') ? 25000 : 90000;
  const timeoutMessage = 'Affiliate OS timed out after ' + Math.round(timeoutMs / 1000) + ' seconds. Check authentication, database connectivity or function logs.';
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error(timeoutMessage));
    }, timeoutMs);
  });
  try {
    const headers = {
      'Content-Type': 'application/json',
      ...(await Promise.race([getAuthHeaders(), timeoutPromise])),
      ...(init.headers || {}),
    };
    const response = await fetch(path, { ...init, headers, signal: controller.signal, cache: 'no-store' });
    const contentType = response.headers.get('content-type') || '';
    const body = contentType.includes('application/json')
      ? await response.json().catch(() => ({}))
      : {};
    if (!response.ok) {
      const detail = body?.hint || body?.error || response.statusText || 'Unknown server error';
      const error: any = new Error('Affiliate OS request failed (' + response.status + '): ' + detail);
      error.status = response.status;
      error.body = body;
      error.path = path;
      throw error;
    }
    if (!contentType.includes('application/json')) {
      throw new Error('Affiliate OS returned a non-JSON response. Check the API route and deployment.');
    }
    return body;
  } catch (error: any) {
    if (error?.name === 'AbortError' || error?.message === timeoutMessage) {
      throw new Error(timeoutMessage);
    }
    throw error;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export const affiliateOSService = {
  growthOperations: () => request('/api/affiliate-os/growth-operations'),
  scaleCampaigns: (programs:string[]) => request('/api/affiliate-os/scale-campaigns',{method:'POST',body:JSON.stringify({programs,confirmed:true})}),
  overview: () => request('/api/affiliate-os/overview') as Promise<AffiliateOSOverview>,
  primaryPartnerSettings: () => request('/api/admin/primary-partners') as Promise<{url:string;enabled:boolean;evidence:string;updatedAt:string|null}>,
  saveHighLevelReferral: (url:string,evidence:string,enabled:boolean) => request('/api/admin/primary-partners/highlevel',{method:'PUT',body:JSON.stringify({url,evidence,enabled})}),
  weeklyRevenue: () => request('/api/revenue/weekly'),
  leadDeliveryStatus: () => request('/api/lead-delivery/status'),
  retryLeadDelivery: () => request('/api/lead-delivery/retry', { method: 'POST', body: '{}' }),
  setMerchantApproval: (slug: string, approvalStatus: string, verificationEvidence = '') =>
    request('/api/affiliate-os/merchants/' + encodeURIComponent(slug) + '/approval', {
      method: 'PATCH',
      body: JSON.stringify({ approvalStatus, verificationEvidence }),
    }),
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
