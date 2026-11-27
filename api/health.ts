import type { IncomingMessage, ServerResponse } from 'node:http';

export interface ServerlessRequest extends IncomingMessage {
  query?: Record<string, unknown>;
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendJson(res, 405, { error: 'Method not allowed. Use GET.' });
    return;
  }

  const ltaConfigured = Boolean(process.env.LTA_ACCOUNT_KEY?.trim());

  if (req.method === 'HEAD') {
    res.statusCode = 200;
    res.setHeader('Cache-Control', 'no-store');
    res.end();
    return;
  }

  sendJson(res, 200, {
    status: 'ok',
    service: 'nextstop-sg-api',
    endpoint: 'LTA DataMall BusArrival v3',
    ltaConfigured,
    timestamp: new Date().toISOString(),
  });
}
