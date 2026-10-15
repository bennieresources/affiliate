import vercelApiHandler from '../server/vercelApiHandler.ts';

export default function handler(req: any, res: any) {
  // Vercel rewrites unknown nested API paths here while preserving the route in
  // __vercel_api_route. Keep the direct health endpoint lightweight.
  if (req.query?.__vercel_api_route !== undefined) {
    return vercelApiHandler(req, res);
  }
  return res.status(200).json({ status: 'ok', time: new Date().toISOString() });
}
