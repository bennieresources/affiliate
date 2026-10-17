import { startServer } from '../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

export default async function handler(req: any, res: any) {
  try {
    const route = String(req.query?.__vercel_api_route || '');
    if (!route) {
      return res.status(200).json({ status: 'ok', time: new Date().toISOString() });
    }

    const url = new URL(String(req.url || '/'), 'https://vercel.invalid');
    const safePath = route
      .split('/')
      .filter(Boolean)
      .map((segment) => encodeURIComponent(segment))
      .join('/');
    const isAffiliateRedirect = /^(go|r)\//i.test(route);
    url.pathname = (isAffiliateRedirect ? '' : '/api') + (safePath ? '/' + safePath : '');
    url.searchParams.delete('__vercel_api_route');
    req.url = url.pathname + url.search;

    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] API fallback initialization failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
