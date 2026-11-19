import { startServer } from '../../server.ts';
import { normalizeVercelAffiliateRedirect } from '../../server/vercelGenericApiPath.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

export default async function handler(req: any, res: any) {
  try {
    const route = normalizeVercelAffiliateRedirect(req, 'go');
    if (!route) return res.status(400).json({ error: 'Invalid affiliate link' });
    req.url = route;
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Affiliate redirect initialization failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
