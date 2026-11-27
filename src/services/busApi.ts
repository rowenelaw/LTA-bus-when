import { SINGAPORE_BUS_STOPS, getServiceMetadata } from '../data/singaporeBusStops';
import {
  BusArrivalResponse,
  BusFeature,
  BusLoad,
  BusServiceArrival,
  BusStop,
  BusType,
  NextBusSlot,
} from '../types/bus';

/**
 * API Integration Boundary
 * ------------------------
 * Currently powered by deterministic client-side simulation so the UI behaves
 * with real-time countdowns and realistic Singapore LTA DataMall schemas.
 *
 * When connecting your backend proxy (e.g. LTA DataMall BusArrivalv2):
 * Replace the body of `fetchBusArrivals` with:
 *   const res = await fetch(`/api/bus-arrival?BusStopCode=${encodeURIComponent(busStopCode)}`);
 *   if (!res.ok) throw new Error('Failed to load bus arrivals');
 *   return res.json();
 */

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function createSlot(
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

  // Deterministic fallback for any valid 5-digit Singapore bus stop code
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

export async function fetchBusArrivals(busStopCode: string): Promise<BusArrivalResponse> {
  // Subtle realistic async latency for smooth loading transitions
  await new Promise((resolve) => setTimeout(resolve, 180));

  const stop = getBusStopByCode(busStopCode);
  const nowMs = Date.now();
  // Cycle ETAs smoothly over a 12-minute rolling window so repeated refreshes feel alive
  const epochMinute = Math.floor(nowMs / 60000);

  const services: BusServiceArrival[] = stop.services.map((serviceNo, index) => {
    const meta = getServiceMetadata(serviceNo);
    const serviceSeed =
      parseInt(stop.busStopCode, 10) * 31 +
      parseInt(serviceNo.replace(/\D/g, ''), 10) * 17 +
      index * 13;

    const headway = 7 + (Math.floor(seededRandom(serviceSeed) * 8)); // 7–14 min headway
    const phase = Math.floor(seededRandom(serviceSeed + 5) * headway);
    const firstWait = (headway - ((epochMinute + phase) % headway)) % headway;
    // Allow 0–14 min realistic arrival; 0–1 displays as "Arr"
    const firstMin = firstWait === 0 ? 0.5 : firstWait;
    const secondMin = firstMin + headway;
    const thirdMin = secondMin + headway + (Math.floor(seededRandom(serviceSeed + 9) * 3));

    const hasThird = seededRandom(serviceSeed + 11) > 0.15;

    return {
      serviceNo,
      operator: meta.operator,
      destinationName: meta.destinationName,
      firstBusTime: meta.firstBusTime,
      lastBusTime: meta.lastBusTime,
      frequencyRange: meta.frequencyRange,
      upcomingStops: meta.upcomingStops,
      nextBus: createSlot(nowMs, firstMin, serviceSeed + epochMinute, stop.busStopCode),
      nextBus2: createSlot(nowMs, secondMin, serviceSeed + epochMinute + 41, stop.busStopCode),
      nextBus3: hasThird
        ? createSlot(nowMs, thirdMin, serviceSeed + epochMinute + 83, stop.busStopCode)
        : null,
    };
  });

  // Sort numerically by service number (like LTA boards)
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
  };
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
