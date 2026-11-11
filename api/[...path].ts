import { startServer } from '../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

/**
 * Vercel's catch-all API function can expose the matched segments through
 * req.query.path while presenting a rewritten req.url to the function.
 * Rebuild the Express URL so server routes such as /api/admin/verify match
 * regardless of which representation Vercel supplies.
 */
function normalizedPath(req: any) {
  const rawPath = req.query?.path;
  const segments = (Array.isArray(rawPath) ? rawPath : rawPath ? [rawPath] : [])
    .flatMap((value: any) => String(value).split('/'))
    .map((value: string) => value.trim())
    .filter(Boolean);

  if (segments[0] === 'api') segments.shift();

  const original = typeof req.url === 'string' ? req.url : '';
  const originalPath = original.split('?')[0] || '/';
  const query = original.includes('?') ? original.slice(original.indexOf('?')) : '';
  const routePath = segments.length
    ? '/api/' + segments.map((value: string) => encodeURIComponent(value)).join('/')
    : originalPath === '/api' || originalPath.startsWith('/api/')
      ? originalPath
      : '/api/' + originalPath.replace(/^\/+/, '');

  return routePath + query;
}

export default async function handler(req: any, res: any) {
  try {
    if (req.url?.split('?')[0] === '/api/health') {
      return res.status(200).json({ status: 'ok', time: new Date().toISOString() });
    }
    req.url = normalizedPath(req);
    appPromise ??= startServer();
    const app = await appPromise;
    return app(req, res);
  } catch (error) {
    console.error('[Vercel] Express handler initialization failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
