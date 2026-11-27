export type BusOperator = 'SBST' | 'SMRT' | 'TTS' | 'GAS';

export type BusLoad = 'SEA' | 'SDA' | 'LSD';

export type BusType = 'SD' | 'DD' | 'BD';

export type BusFeature = 'WAB' | '';

export type Region = 'Central' | 'East' | 'West' | 'North' | 'North-East';

export interface NextBusSlot {
  estimatedArrival: string; // ISO 8601 timestamp
  load: BusLoad;
  feature: BusFeature;
  type: BusType;
  visitNumber: number;
  originCode: string;
  destinationCode: string;
}

export interface BusServiceArrival {
  serviceNo: string;
  operator: BusOperator;
  destinationName: string;
  firstBusTime: string;
  lastBusTime: string;
  frequencyRange: string;
  upcomingStops: string[];
  nextBus: NextBusSlot;
  nextBus2: NextBusSlot | null;
  nextBus3: NextBusSlot | null;
}

export interface BusStop {
  busStopCode: string;
  roadName: string;
  description: string;
  region: Region;
  nearbyMrt?: string;
  services: string[];
  isCustomFallback?: boolean;
}

export interface BusArrivalResponse {
  busStopCode: string;
  stop: BusStop;
  services: BusServiceArrival[];
  fetchedAt: string;
  source: 'live' | 'preview';
  statusNote?: string;
}

export interface FavouriteStop {
  busStopCode: string;
  description: string;
  roadName: string;
  region: Region;
  nickname?: string;
  addedAt: string;
}

export interface PinnedService {
  busStopCode: string;
  serviceNo: string;
}
