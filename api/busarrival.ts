import type { IncomingMessage, ServerResponse } from 'node:http';

const LTA_BUS_ARRIVAL_ENDPOINT =
  'https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival';
const REQUEST_TIMEOUT_MS = 8000;

export interface ServerlessRequest extends IncomingMessage {
  query?: Record<string, unknown>;
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function getQueryParam(
  req: ServerlessRequest,
  ...keys: string[]
): string | undefined {
  for (const key of keys) {
    if (req.query && key in req.query) {
      const val = req.query[key];
      if (typeof val === 'string') return val;
      if (Array.isArray(val) && typeof val[0] === 'string') return val[0];
    }
  }
  if (req.url) {
    const parsed = new URL(req.url, 'http://localhost');
    for (const key of keys) {
      const val = parsed.searchParams.get(key);
      if (val !== null) return val;
    }
  }
  return undefined;
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed. Use GET.' });
    return;
  }

  const rawBusStopCode = getQueryParam(req, 'BusStopCode', 'busStopCode')?.trim();
  const rawServiceNo = getQueryParam(req, 'ServiceNo', 'serviceNo')?.trim();

  if (!rawBusStopCode || !/^\d{5}$/.test(rawBusStopCode)) {
    sendJson(res, 400, {
      error: 'BusStopCode is required and must be a 5-digit numeric code.',
    });
    return;
  }

  if (rawServiceNo && !/^[A-Za-z0-9]{1,6}$/.test(rawServiceNo)) {
    sendJson(res, 400, {
      error: 'ServiceNo must be 1–6 alphanumeric characters.',
    });
    return;
  }

  const accountKey = process.env.LTA_ACCOUNT_KEY?.trim();
  if (!accountKey) {
    res.setHeader('Cache-Control', 'no-store');
    sendJson(res, 503, {
      error: 'LTA_ACCOUNT_KEY is not configured on the server.',
      configured: false,
    });
    return;
  }

  const upstreamUrl = new URL(LTA_BUS_ARRIVAL_ENDPOINT);
  upstreamUrl.searchParams.set('BusStopCode', rawBusStopCode);
  if (rawServiceNo) {
    upstreamUrl.searchParams.set('ServiceNo', rawServiceNo);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const upstreamRes = await fetch(upstreamUrl.toString(), {
      method: 'GET',
      headers: {
        AccountKey: accountKey,
        accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!upstreamRes.ok) {
      res.setHeader('Cache-Control', 'no-store');
      sendJson(
        res,
        upstreamRes.status === 401 || upstreamRes.status === 403
          ? 502
          : upstreamRes.status,
        {
          error: `LTA DataMall returned status ${upstreamRes.status}.`,
          configured: true,
        }
      );
      return;
    }

    const data = await upstreamRes.json();
    res.setHeader('Cache-Control', 'public, max-age=15, s-maxage=20');
    sendJson(res, 200, data);
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    sendJson(res, isTimeout ? 504 : 502, {
      error: isTimeout
        ? 'Timed out waiting for LTA DataMall response.'
        : 'Failed to connect to LTA DataMall.',
      configured: true,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
