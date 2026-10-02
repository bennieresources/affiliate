import { startServer } from '../../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

export default async function handler(req: any, res: any) {
  try {
    req.url = '/api/affiliate-os/public-config';
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Affiliate OS public config initialization failed:', error);
    return res.status(500).json({ error: 'Affiliate OS public config initialization failed' });
  }
}
