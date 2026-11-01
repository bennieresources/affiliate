import { startServer } from '../../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

/**
 * The root /api/[...path] function does not reliably match nested routes
 * on the deployed Vite project. Give revenue endpoints their own catch-all.
 */
export default async function handler(req: any, res: any) {
  try {
    const raw = req.query?.path;
    const pieces = (Array.isArray(raw) ? raw : raw ? [raw] : [])
      .flatMap((part: unknown) => String(part).split('/'))
      .filter(Boolean);
    if (pieces[0] === 'api') pieces.shift();
    if (pieces[0] === 'revenue') pieces.shift();
    const rawUrl = typeof req.url === 'string' ? req.url : '';
    const originalPath = rawUrl.split('?')[0];
    const fallback = originalPath.startsWith('/api/revenue/')
      ? originalPath.slice('/api/revenue/'.length).split('/').filter(Boolean)
      : [];
    const segments = pieces.length ? pieces : fallback;
    if (!segments.length || segments.some((part: string) => part === '.' || part === '..')) {
      return res.status(404).json({ error: 'Revenue route not found.' });
    }
    const suffix = segments.map((part: string) => encodeURIComponent(part)).join('/');
    const query = rawUrl.includes('?') ? rawUrl.slice(rawUrl.indexOf('?')) : '';
    req.url = '/api/revenue/' + suffix + query;
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Revenue route initialization failed:', error);
    return res.status(500).json({ error: 'Revenue service unavailable.' });
  }
}
