import { startServer } from '../../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

/** Retain server-side, expiring grant verification for free resource downloads. */
export default async function handler(req: any, res: any) {
  try {
    const assetId = String(req.query?.assetId || '').trim();
    if (!/^[a-z0-9-]{1,100}$/i.test(assetId)) return res.status(400).json({ error: 'Invalid asset.' });
    const rawUrl = typeof req.url === 'string' ? req.url : '';
    const query = rawUrl.includes('?') ? rawUrl.slice(rawUrl.indexOf('?')) : '';
    req.url = '/api/download/' + encodeURIComponent(assetId) + query;
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Free resource delivery unavailable:', error);
    return res.status(500).json({ error: 'Resource delivery unavailable.' });
  }
}
