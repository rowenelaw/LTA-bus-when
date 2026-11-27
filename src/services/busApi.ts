import { SINGAPORE_BUS_STOPS, getServiceMetadata } from '../data/singaporeBusStops';
import {
  BusArrivalResponse,
  BusFeature,
  BusLoad,
  BusOperator,
  BusServiceArrival,
  BusStop,
  BusType,
  NextBusSlot,
} from '../types/bus';

interface LtaNextBusRaw {
  OriginCode?: string;
  DestinationCode?: string;
  EstimatedArrival?: string;
  Monitored?: number;
  Latitude?: string;
  Longitude?: string;
  VisitNumber?: string;
  Load?: string;
  Feature?: string;
  Type?: string;
}

interface LtaServiceRaw {
  ServiceNo?: string;
  Operator?: string;
  NextBus?: LtaNextBusRaw;
  NextBus2?: LtaNextBusRaw;
  NextBus3?: LtaNextBusRaw;
}

interface LtaBusArrivalRaw {
  BusStopCode?: string;
  Services?: LtaServiceRaw[];
}

function normalizeOperator(op?: string, fallback: BusOperator = 'SBST'): BusOperator {
  if (op === 'SBST' || op === 'SMRT' || op === 'TTS' || op === 'GAS') {
    return op;
  }
  return fallback;
}

function normalizeLoad(load?: string): BusLoad {
  if (load === 'SEA' || load === 'SDA' || load === 'LSD') {
    return load;
  }
  return 'SEA';
}

function normalizeType(type?: string): BusType {
  if (type === 'SD' || type === 'DD' || type === 'BD') {
    return type;
  }
  return 'SD';
}

function normalizeFeature(feature?: string): BusFeature {
  return feature === 'WAB' ? 'WAB' : '';
}

function normalizeSlot(raw?: LtaNextBusRaw): NextBusSlot | null {
  if (!raw || !raw.EstimatedArrival || !raw.EstimatedArrival.trim()) {
    return null;
  }
  return {
    estimatedArrival: raw.EstimatedArrival,
    load: normalizeLoad(raw.Load),
    feature: normalizeFeature(raw.Feature),
    type: normalizeType(raw.Type),
    visitNumber: Number(raw.VisitNumber) || 1,
    originCode: raw.OriginCode ?? '',
    destinationCode: raw.DestinationCode ?? '',
  };
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function createPreviewSlot(
  nowMs: number,
  minutesFromNow: number,
  seed: number,
  busStopCode: string
): NextBusSlot {
  const arrivalTime = new Date(nowMs + minutesFromNow * 60 * 1000);
  const r1 = seededRandom(seed + 1);
  const r2 = seededRandom(seed + 2);
  const r3 = seededRandom(seed + 3);

  const load: BusLoad = r1 < 0.58 ? 'SEA' : r1 < 0.87 ? 'SDA' : 'LSD';
  const type: BusType = r2 < 0.52 ? 'DD' : r2 < 0.92 ? 'SD' : 'BD';
  const feature: BusFeature = r3 < 0.92 ? 'WAB' : '';

  return {
    estimatedArrival: arrivalTime.toISOString(),
    load,
    feature,
    type,
    visitNumber: 1,
    originCode: busStopCode,
    destinationCode: '75009',
  };
}

export function getBusStopByCode(busStopCode: string): BusStop {
  const cleaned = busStopCode.trim();
  const known = SINGAPORE_BUS_STOPS.find((stop) => stop.busStopCode === cleaned);
  if (known) return known;

  const numericSeed = parseInt(cleaned, 10) || 10000;
  const fallbackRoads = [
    'Bukit Timah Rd',
    'Serangoon Rd',
    'Upper Thomson Rd',
    'Commonwealth Ave',
    'Yio Chu Kang Rd',
    'Changi Rd',
    'Jurong East Ave 1',
  ];
  const fallbackAreas = [
    'Blk 104',
    'Opp Community Club',
    'Bef Junction',
    'Aft Market',
    'Opp MRT Exit B',
    'Town Centre',
  ];
  const commonServices = ['14', '36', '65', '97', '143', '175', '190', '960'];
  const pickedServices = commonServices.filter(
    (_, idx) => seededRandom(numericSeed + idx * 7) > 0.38
  );

  return {
    busStopCode: cleaned,
    roadName: fallbackRoads[numericSeed % fallbackRoads.length],
    description: `${fallbackAreas[numericSeed % fallbackAreas.length]} (Stop ${cleaned})`,
    region: (['Central', 'East', 'West', 'North', 'North-East'] as const)[numericSeed % 5],
    services: pickedServices.length >= 3 ? pickedServices : ['14', '65', '175', '960'],
    isCustomFallback: true,
  };
}

function buildPreviewResponse(
  busStopCode: string,
  statusNote?: string
): BusArrivalResponse {
  const stop = getBusStopByCode(busStopCode);
  const nowMs = Date.now();
  const epochMinute = Math.floor(nowMs / 60000);

  const services: BusServiceArrival[] = stop.services.map((serviceNo, index) => {
    const meta = getServiceMetadata(serviceNo);
    const serviceSeed =
      parseInt(stop.busStopCode, 10) * 31 +
      parseInt(serviceNo.replace(/\D/g, ''), 10) * 17 +
      index * 13;

    const headway = 7 + Math.floor(seededRandom(serviceSeed) * 8);
    const phase = Math.floor(seededRandom(serviceSeed + 5) * headway);
    const firstWait = (headway - ((epochMinute + phase) % headway)) % headway;
    const firstMin = firstWait === 0 ? 0.5 : firstWait;
    const secondMin = firstMin + headway;
    const thirdMin = secondMin + headway + Math.floor(seededRandom(serviceSeed + 9) * 3);
    const hasThird = seededRandom(serviceSeed + 11) > 0.15;

    return {
      serviceNo,
      operator: meta.operator,
      destinationName: meta.destinationName,
      firstBusTime: meta.firstBusTime,
      lastBusTime: meta.lastBusTime,
      frequencyRange: meta.frequencyRange,
      upcomingStops: meta.upcomingStops,
      nextBus: createPreviewSlot(nowMs, firstMin, serviceSeed + epochMinute, stop.busStopCode),
      nextBus2: createPreviewSlot(
        nowMs,
        secondMin,
        serviceSeed + epochMinute + 41,
        stop.busStopCode
      ),
      nextBus3: hasThird
        ? createPreviewSlot(nowMs, thirdMin, serviceSeed + epochMinute + 83, stop.busStopCode)
        : null,
    };
  });

  services.sort((a, b) => {
    const numA = parseInt(a.serviceNo.replace(/\D/g, ''), 10);
    const numB = parseInt(b.serviceNo.replace(/\D/g, ''), 10);
    if (numA !== numB) return numA - numB;
    return a.serviceNo.localeCompare(b.serviceNo);
  });

  return {
    busStopCode: stop.busStopCode,
    stop,
    services,
    fetchedAt: new Date(nowMs).toISOString(),
    source: 'preview',
    statusNote,
  };
}

function mapLtaResponse(
  raw: LtaBusArrivalRaw,
  requestedStopCode: string
): BusArrivalResponse {
  const stopCode = raw.BusStopCode?.trim() || requestedStopCode;
  const stop = getBusStopByCode(stopCode);
  const nowMs = Date.now();

  const services: BusServiceArrival[] = (raw.Services ?? [])
    .map((svc): BusServiceArrival | null => {
      const serviceNo = svc.ServiceNo?.trim();
      if (!serviceNo) return null;

      const nextBus = normalizeSlot(svc.NextBus);
      if (!nextBus) return null;

      const meta = getServiceMetadata(serviceNo);
      const destKnown = SINGAPORE_BUS_STOPS.find(
        (s) => s.busStopCode === nextBus.destinationCode
      );

      return {
        serviceNo,
        operator: normalizeOperator(svc.Operator, meta.operator),
        destinationName:
          destKnown?.description ??
          (nextBus.destinationCode
            ? `${meta.destinationName} (${nextBus.destinationCode})`
            : meta.destinationName),
        firstBusTime: meta.firstBusTime,
        lastBusTime: meta.lastBusTime,
        frequencyRange: meta.frequencyRange,
        upcomingStops: meta.upcomingStops,
        nextBus,
        nextBus2: normalizeSlot(svc.NextBus2),
        nextBus3: normalizeSlot(svc.NextBus3),
      };
    })
    .filter((item): item is BusServiceArrival => item !== null);

  services.sort((a, b) => {
    const numA = parseInt(a.serviceNo.replace(/\D/g, ''), 10);
    const numB = parseInt(b.serviceNo.replace(/\D/g, ''), 10);
    if (numA !== numB) return numA - numB;
    return a.serviceNo.localeCompare(b.serviceNo);
  });

  return {
    busStopCode: stopCode,
    stop,
    services,
    fetchedAt: new Date(nowMs).toISOString(),
    source: 'live',
  };
}

export async function fetchBusArrivals(
  busStopCode: string,
  serviceNo?: string
): Promise<BusArrivalResponse> {
  const params = new URLSearchParams({ BusStopCode: busStopCode.trim() });
  if (serviceNo?.trim()) {
    params.set('ServiceNo', serviceNo.trim());
  }

  const response = await fetch(`/api/busarrival?${params.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (response.status === 503) {
    let payload: { configured?: boolean } | null = null;
    try {
      payload = (await response.json()) as { configured?: boolean };
    } catch {
      payload = null;
    }

    if (payload?.configured === false) {
      return buildPreviewResponse(
        busStopCode,
        'Add LTA_ACCOUNT_KEY in your environment secrets to switch from preview timings to live LTA DataMall v3 data.'
      );
    }
  }

  if (!response.ok) {
    let message = `Unable to fetch arrivals (HTTP ${response.status}).`;
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody?.error) message = errBody.error;
    } catch {
      // Keep default message
    }
    throw new Error(message);
  }

  const raw = (await response.json()) as LtaBusArrivalRaw;
  return mapLtaResponse(raw, busStopCode);
}

export function searchBusStops(query: string): BusStop[] {
  const q = query.trim().toLowerCase();
  if (!q) return SINGAPORE_BUS_STOPS.slice(0, 8);

  return SINGAPORE_BUS_STOPS.filter(
    (stop) =>
      stop.busStopCode.includes(q) ||
      stop.description.toLowerCase().includes(q) ||
      stop.roadName.toLowerCase().includes(q) ||
      (stop.nearbyMrt && stop.nearbyMrt.toLowerCase().includes(q)) ||
      stop.services.some((svc) => svc.toLowerCase() === q)
  );
}

export function getAllBusStops(): BusStop[] {
  return SINGAPORE_BUS_STOPS;
}

export function formatMinutesLabel(isoTimestamp: string, nowMs: number): {
  label: string;
  isArriving: boolean;
  minutes: number;
} {
  const diffMs = new Date(isoTimestamp).getTime() - nowMs;
  const minutes = Math.max(0, Math.floor(diffMs / 60000));
  if (minutes <= 1) {
    return { label: 'Arr', isArriving: true, minutes: 0 };
  }
  return { label: `${minutes} min`, isArriving: false, minutes };
}

export function formatClockTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  return date.toLocaleTimeString('en-SG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}
