import { handleApiRequest } from '../server/vercelApiHandler.ts';

export default function handler(req: any, res: any) {
  return handleApiRequest(req, res, req.query?.path);
}
