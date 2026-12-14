import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { handleR2Request, type R2Env } from './r2Core.ts';

async function readNodeRequestBody(req: IncomingMessage): Promise<Uint8Array> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

async function nodeToWebRequest(req: IncomingMessage): Promise<Request> {
  const host = req.headers.host || 'localhost:3000';
  const rawPath = req.url || '/';
  const fullPath = rawPath.startsWith('/api/r2') ? rawPath : `/api/r2${rawPath === '/' ? '' : rawPath}`;
  const url = `http://${host}${fullPath}`;

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) {
      for (const item of value) headers.append(key, item);
    } else if (typeof value === 'string') {
      headers.set(key, value);
    }
  }

  const method = (req.method || 'GET').toUpperCase();
  const hasBody = method !== 'GET' && method !== 'HEAD';
  const body = hasBody ? await readNodeRequestBody(req) : undefined;

  return new Request(url, {
    method,
    headers,
    body: body ? (body as BodyInit) : undefined,
  });
}

async function writeWebResponse(webRes: Response, res: ServerResponse): Promise<void> {
  res.statusCode = webRes.status;
  webRes.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });
  const arrayBuffer = await webRes.arrayBuffer();
  res.end(Buffer.from(arrayBuffer));
}

export function r2VitePlugin(env: Record<string, string>): Plugin {
  return {
    name: 'masterdev-r2-api',
    configureServer(server) {
      server.middlewares.use('/api/r2', async (req, res, next) => {
        try {
          const webRequest = await nodeToWebRequest(req);
          const mergedEnv: R2Env = { ...process.env, ...env };
          const webResponse = await handleR2Request(webRequest, mergedEnv);
          await writeWebResponse(webResponse, res);
        } catch (err) {
          next(err);
        }
      });
    },
  };
}
