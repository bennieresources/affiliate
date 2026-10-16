import { startServer } from '../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

export async function handleApiRequest(req: any, res: any, rawPath?: unknown) {
  const segments = (Array.isArray(rawPath) ? rawPath : rawPath ? [rawPath] : [])
    .flatMap((value) => String(value).split('/'))
    .filter(Boolean);
  const url = new URL(String(req.url || '/'), 'https://vercel.invalid');

  if (segments.length) {
    url.pathname = '/api/' + segments.map((segment) => encodeURIComponent(segment)).join('/');
  } else if (url.pathname !== '/api' && !url.pathname.startsWith('/api/')) {
    url.pathname = '/api' + (url.pathname.startsWith('/') ? url.pathname : '/' + url.pathname);
  }

  req.url = url.pathname + url.search;

  try {
    appPromise ??= startServer();
    return await (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Express handler initialization failed:', error);
    if (!res.headersSent) return res.status(500).json({ error: 'Internal server error' });
    throw error;
  }
}
