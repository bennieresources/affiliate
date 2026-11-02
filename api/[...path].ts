import { startServer } from '../server.ts';

/**
 * Preserve exact Stripe webhook bytes. Express validates the Stripe signature
 * before parsing JSON; all other POST endpoints use Express's JSON parser.
 */
export const config = { api: { bodyParser: false } };

let appPromise: ReturnType<typeof startServer> | undefined;

const forwardedApiPaths = new Set([
  'revenue/status',
  'revenue/sample',
  'revenue/checkout',
  'revenue/stripe-webhook',
  'revenue/receipt',
  'revenue/download',
  'revenue/weekly',
  'public/partner-status',
  'admin/verify',
  'lead-delivery/status',
  'lead-delivery/retry',
  'leads',
  'service-applications',
  'contact',
]);

function restoreForwardedRoute(req: any) {
  const path = req.query?.forward;
  if (typeof path !== 'string') return;
  const normalized = path.replace(/^\/?api\//, '').replace(/^\//, '');
  if (!forwardedApiPaths.has(normalized) &&
      !/^download\/[a-z0-9-]{1,100}$/i.test(normalized) &&
      !/^(?:go|r)\/[a-z0-9-]{1,80}$/i.test(normalized)) {
    throw new Error('Unsupported forwarded API route.');
  }
  const original = typeof req.url === 'string' ? req.url : '/api/route';
  const query = new URL(original, 'https://resources.bennietay.com').searchParams;
  query.delete('forward');
  const rest = query.toString();
  req.url = (/^(?:go|r)\//.test(normalized) ? '/' : '/api/') + normalized + (rest ? '?' + rest : '');
}


export default async function handler(req: any, res: any) {
  try {
    if (req.url?.split('?')[0] === '/api/health') {
      return res.status(200).json({ status: 'ok', time: new Date().toISOString() });
    }
    restoreForwardedRoute(req);
    appPromise ??= startServer();
    const app = await appPromise;
    return app(req, res);
  } catch (error) {
    console.error('[Vercel] Express handler initialization failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
