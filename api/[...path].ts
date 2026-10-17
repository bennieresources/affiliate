import { startServer } from '../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

function normalizeApiPath(req: any) {
  const url = new URL(String(req.url || '/'), 'https://vercel.invalid');
  const raw = req.query?.path;
  const segments = (Array.isArray(raw) ? raw : raw ? [raw] : [])
    .flatMap((value: unknown) => String(value).split('/'))
    .filter(Boolean);

  if (segments.length > 0) {
    const isAffiliateRedirect = segments[0] === 'go' || segments[0] === 'r';
    url.pathname = (isAffiliateRedirect ? '' : '/api') + '/' + segments.map((segment: string) => encodeURIComponent(segment)).join('/');
  } else if (url.pathname !== '/api' && !url.pathname.startsWith('/api/')) {
    url.pathname = '/api' + (url.pathname.startsWith('/') ? url.pathname : '/' + url.pathname);
  }

  req.url = url.pathname + url.search;
}

export default async function handler(req: any, res: any) {
  try {
    normalizeApiPath(req);
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] Express handler initialization failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
