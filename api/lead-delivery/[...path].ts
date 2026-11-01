import { startServer } from '../../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

export default async function handler(req: any, res: any) {
  try {
    const original = typeof req.url === 'string' ? req.url : '';
    const raw = req.query?.path;
    const parts = (Array.isArray(raw) ? raw : raw ? [raw] : [])
      .flatMap((item: unknown) => String(item).split('/')).filter(Boolean);
    if (parts[0] === 'api') parts.shift();
    if (parts[0] === 'lead-delivery') parts.shift();
    const fallback = original.split('?')[0].replace(/^\/api\/lead-delivery\//, '').split('/').filter(Boolean);
    const suffix = (parts.length ? parts : fallback).map((part: string) => encodeURIComponent(part)).join('/');
    if (!suffix) return res.status(404).json({ error: 'Not found.' });
    const query = original.includes('?') ? original.slice(original.indexOf('?')) : '';
    req.url = '/api/lead-delivery/' + suffix + query;
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Lead delivery route unavailable:', error);
    return res.status(500).json({ error: 'Lead delivery service unavailable.' });
  }
}
