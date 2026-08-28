import { startServer } from '../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

export default async function handler(req: any, res: any) {
  try {
    if (req.url?.split('?')[0] === '/api/health') {
      return res.status(200).json({ status: 'ok', time: new Date().toISOString() });
    }
    appPromise ??= startServer();
    const app = await appPromise;
    return app(req, res);
  } catch (error) {
    console.error('[Vercel] Express handler initialization failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
