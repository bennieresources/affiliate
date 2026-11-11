import { startServer } from '../../server.ts';
import { normalizeVercelScopedApiPath } from '../../server/vercelScopedApiPath.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

export default async function handler(req: any, res: any) {
  try {
    req.url = normalizeVercelScopedApiPath(req, 'traffic-autopilot');
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Traffic Autopilot route initialization failed:', error);
    return res.status(500).json({ error: 'Traffic Autopilot route initialization failed' });
  }
}
