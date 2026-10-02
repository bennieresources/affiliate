import { startServer } from '../../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

export default async function handler(req: any, res: any) {
  try {
    const query = typeof req.url === 'string' && req.url.includes('?')
      ? req.url.slice(req.url.indexOf('?'))
      : '';
    req.url = '/api/affiliate-os/overview' + query;
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Affiliate OS overview initialization failed:', error);
    return res.status(500).json({ error: 'Affiliate OS overview initialization failed' });
  }
}
