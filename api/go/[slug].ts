import { startServer } from '../../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

export default async function handler(req: any, res: any) {
  try {
    const slug = String(req.query?.slug || '').trim();
    if (!slug) return res.status(400).json({ error: 'Missing affiliate slug' });
    const query = typeof req.url === 'string' && req.url.includes('?')
      ? req.url.slice(req.url.indexOf('?'))
      : '';
    req.url = `/go/${encodeURIComponent(slug)}${query}`;
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Affiliate redirect initialization failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
