import { handleApiRequest } from '../server/vercelApiHandler.ts';

export default async function handler(req: any, res: any) {
  const route = req.query?.__vercel_api_route;
  if (!route) {
    return res.status(200).json({ status: 'ok', time: new Date().toISOString() });
  }

  const url = new URL(String(req.url || '/'), 'https://vercel.invalid');
  url.searchParams.delete('__vercel_api_route');
  req.url = url.pathname + url.search;
  return handleApiRequest(req, res, route);
}
