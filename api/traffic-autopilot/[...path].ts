import { startServer } from '../../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

function normalizedPath(req: any) {
  const raw = req.query?.path;
  const segments = (Array.isArray(raw) ? raw : raw ? [raw] : [])
    .map((value: any) => String(value))
    .filter(Boolean);
  if (segments[0] === 'traffic-autopilot') segments.shift();
  const suffix = segments.map((value: string) => encodeURIComponent(value)).join('/');
  const original = typeof req.url === 'string' ? req.url : '';
  const query = original.includes('?') ? original.slice(original.indexOf('?')) : '';
  return '/api/traffic-autopilot/' + suffix + query;
}

export default async function handler(req: any, res: any) {
  try {
    req.url = normalizedPath(req);
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Traffic Autopilot route initialization failed:', error);
    return res.status(500).json({ error: 'Traffic Autopilot route initialization failed' });
  }
}
