import { startServer } from '../server.ts';
import { normalizeVercelGenericApiPath } from '../server/vercelGenericApiPath.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

/**
 * The Vercel rewrite for unmatched nested /api paths calls /api/__dispatch;
 * restore the canonical Express URL before forwarding the request.
 */
export default async function handler(req: any, res: any) {
  try {
    const route = normalizeVercelGenericApiPath(req);
    if (!route) return res.status(404).json({ error: 'Unknown API route' });
    if (route.split('?')[0] === '/api/health') {
      return res.status(200).json({ status: 'ok', time: new Date().toISOString() });
    }
    req.url = route;
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Express handler initialization failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
