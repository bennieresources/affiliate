import { startServer } from '../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

function normalizeApiPath(req: any) {
  const url = new URL(String(req.url || '/'), 'https://vercel.invalid');
  const route = String(req.query?.__vercel_api_route || '').trim();
  if (route) {
    const safePath = route.split('/').filter(Boolean).map((segment) => encodeURIComponent(segment)).join('/');
    const isAffiliateRedirect = /^(go|r)\//i.test(route);
    url.pathname = (isAffiliateRedirect ? '' : '/api') + (safePath ? '/' + safePath : '');
    url.searchParams.delete('__vercel_api_route');
    req.url = url.pathname + url.search;
    return;
  }

  const raw = req.query?.path;
  const segments = (Array.isArray(raw) ? raw : raw ? [raw] : [])
    .flatMap((value: unknown) => String(value).split('/'))
    .filter(Boolean);
  if (segments.length > 0) {
    url.pathname = '/api/' + segments.map((segment: string) => encodeURIComponent(segment)).join('/');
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
