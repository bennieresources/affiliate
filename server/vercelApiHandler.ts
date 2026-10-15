import { startServer } from '../server.ts';

let appPromise: ReturnType<typeof startServer> | undefined;

const withApiPrefix = (req: any) => {
  const incomingUrl = String(req.url || '/');
  const url = new URL(incomingUrl, 'https://vercel.invalid');
  const rewrittenPath = url.searchParams.get('__vercel_api_route');
  const routeParam = req.query?.path;
  const routeSegments = (Array.isArray(routeParam) ? routeParam : routeParam ? [routeParam] : [])
    .flatMap((value: unknown) => String(value).split('/'))
    .filter(Boolean);

  if (rewrittenPath !== null) {
    const safePath = rewrittenPath
      .split('/')
      .filter(Boolean)
      .map((segment) => encodeURIComponent(segment))
      .join('/');
    url.pathname = '/api' + (safePath ? '/' + safePath : '');
    url.searchParams.delete('__vercel_api_route');
  } else if (routeSegments.length > 0) {
    const safePath = routeSegments.map((segment: string) => encodeURIComponent(segment)).join('/');
    url.pathname = '/api/' + safePath;
  } else if (url.pathname !== '/api' && !url.pathname.startsWith('/api/')) {
    url.pathname = '/api' + (url.pathname.startsWith('/') ? url.pathname : '/' + url.pathname);
  }

  req.url = url.pathname + url.search;
};

export default async function handler(req: any, res: any) {
  try {
    withApiPrefix(req);
    appPromise ??= startServer();
    const app = await appPromise;
    return app(req, res);
  } catch (error) {
    console.error('[Vercel] Express handler initialization failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
