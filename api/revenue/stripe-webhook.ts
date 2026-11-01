import { startServer } from '../../server.ts';

/** Raw Stripe request bytes must reach the Express signature verifier unchanged. */
export const config = { api: { bodyParser: false } };
let appPromise: ReturnType<typeof startServer> | undefined;

export default async function handler(req: any, res: any) {
  try {
    const rawUrl = typeof req.url === 'string' ? req.url : '';
    const query = rawUrl.includes('?') ? rawUrl.slice(rawUrl.indexOf('?')) : '';
    req.url = '/api/revenue/stripe-webhook' + query;
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Stripe webhook initialization failed:', error);
    return res.status(500).json({ error: 'Payment webhook unavailable; retry required.' });
  }
}
