import type { Config } from '@netlify/functions';
import { handleR2Request, type R2Env } from '../../server/r2Core.ts';

export default async (req: Request): Promise<Response> => {
  return handleR2Request(req, process.env as R2Env);
};

export const config: Config = {
  path: '/api/r2/*',
};
