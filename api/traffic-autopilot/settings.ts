import { startServer } from '../../server.ts';
let appPromise: ReturnType<typeof startServer> | undefined;
export default async function handler(req: any, res: any) {
  try {
    req.url = '/api/traffic-autopilot/settings';
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Traffic Autopilot settings initialization failed:', error);
    return res.status(500).json({ error: 'Traffic Autopilot settings initialization failed' });
  }
}
