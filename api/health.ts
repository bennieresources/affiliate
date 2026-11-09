import { startServer } from '../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

export default async function handler(req: any, res: any) {
  try {
    const route = String(req.query?.__vercel_api_route || '').trim();
    if (!route) {
      appPromise ??= startServer();
      return (await appPromise)(req, res);
    }

    const url = new URL(String(req.url || '/'), 'https://vercel.invalid');
    const safePath = route.split('/').filter(Boolean).map((segment) => encodeURIComponent(segment)).join('/');
    const isAffiliateRedirect = /^(go|r)\//i.test(route);
    const isContentPage = /^page\//i.test(route);
    const contentPath = safePath.replace(/^page\//i, '');
    url.pathname = isAffiliateRedirect
      ? '/' + safePath
      : isContentPage
        ? '/' + contentPath
        : '/api' + (safePath ? '/' + safePath : '');
    url.searchParams.delete('__vercel_api_route');
    req.url = url.pathname + url.search;
    appPromise ??= startServer();
    return (await appPromise)(req, res);
  } catch (error) {
    console.error('[Vercel] API fallback initialization failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
