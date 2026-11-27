import { useCallback, useEffect, useState } from 'react';
import { BusStop, FavouriteStop, PinnedService } from '../types/bus';

const FAV_STOPS_KEY = 'nextstop_sg_favourite_stops_v1';
const PINNED_SERVICES_KEY = 'nextstop_sg_pinned_services_v1';
const RECENT_STOPS_KEY = 'nextstop_sg_recent_stops_v1';

const DEFAULT_FAVOURITES: FavouriteStop[] = [
  {
    busStopCode: '09048',
    description: 'Orchard Stn / Tang Plaza',
    roadName: 'Orchard Rd',
    region: 'Central',
    nickname: 'Town Shopping',
    addedAt: '2026-01-01T08:00:00.000Z',
  },
  {
    busStopCode: '01012',
    description: 'Hotel Grand Pacific',
    roadName: 'Victoria St',
    region: 'Central',
    nickname: 'Office Stop',
    addedAt: '2026-01-02T08:00:00.000Z',
  },
  {
    busStopCode: '14141',
    description: 'VivoCity',
    roadName: 'Telok Blangah Rd',
    region: 'Central',
    addedAt: '2026-01-03T08:00:00.000Z',
  },
];

const DEFAULT_PINNED_SERVICES: PinnedService[] = [
  { busStopCode: '09048', serviceNo: '190' },
  { busStopCode: '09048', serviceNo: '175' },
  { busStopCode: '01012', serviceNo: '175' },
  { busStopCode: '14141', serviceNo: '97' },
];

const DEFAULT_RECENT_CODES = ['09048', '01012', '14141', '75009', '28009'];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useFavourites() {
  const [favouriteStops, setFavouriteStops] = useState<FavouriteStop[]>(() =>
    loadJson<FavouriteStop[]>(FAV_STOPS_KEY, DEFAULT_FAVOURITES)
  );
  const [pinnedServices, setPinnedServices] = useState<PinnedService[]>(() =>
    loadJson<PinnedService[]>(PINNED_SERVICES_KEY, DEFAULT_PINNED_SERVICES)
  );
  const [recentStopCodes, setRecentStopCodes] = useState<string[]>(() =>
    loadJson<string[]>(RECENT_STOPS_KEY, DEFAULT_RECENT_CODES)
  );

  useEffect(() => {
    try {
      localStorage.setItem(FAV_STOPS_KEY, JSON.stringify(favouriteStops));
    } catch {
      // Ignore storage quota errors
    }
  }, [favouriteStops]);

  useEffect(() => {
    try {
      localStorage.setItem(PINNED_SERVICES_KEY, JSON.stringify(pinnedServices));
    } catch {
      // Ignore storage quota errors
    }
  }, [pinnedServices]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_STOPS_KEY, JSON.stringify(recentStopCodes));
    } catch {
      // Ignore storage quota errors
    }
  }, [recentStopCodes]);

  const isStopFavourite = useCallback(
    (busStopCode: string) =>
      favouriteStops.some((fav) => fav.busStopCode === busStopCode),
    [favouriteStops]
  );

  const toggleFavouriteStop = useCallback((stop: BusStop) => {
    setFavouriteStops((prev) => {
      const exists = prev.some((fav) => fav.busStopCode === stop.busStopCode);
      if (exists) {
        return prev.filter((fav) => fav.busStopCode !== stop.busStopCode);
      }
      const next: FavouriteStop = {
        busStopCode: stop.busStopCode,
        description: stop.description,
        roadName: stop.roadName,
        region: stop.region,
        addedAt: new Date().toISOString(),
      };
      return [next, ...prev];
    });
  }, []);

  const updateStopNickname = useCallback((busStopCode: string, nickname: string) => {
    const trimmed = nickname.trim();
    setFavouriteStops((prev) =>
      prev.map((fav) =>
        fav.busStopCode === busStopCode
          ? { ...fav, nickname: trimmed || undefined }
          : fav
      )
    );
  }, []);

  const removeFavouriteStop = useCallback((busStopCode: string) => {
    setFavouriteStops((prev) => prev.filter((fav) => fav.busStopCode !== busStopCode));
  }, []);

  const isServicePinned = useCallback(
    (busStopCode: string, serviceNo: string) =>
      pinnedServices.some(
        (pin) => pin.busStopCode === busStopCode && pin.serviceNo === serviceNo
      ),
    [pinnedServices]
  );

  const togglePinnedService = useCallback((busStopCode: string, serviceNo: string) => {
    setPinnedServices((prev) => {
      const exists = prev.some(
        (pin) => pin.busStopCode === busStopCode && pin.serviceNo === serviceNo
      );
      if (exists) {
        return prev.filter(
          (pin) => !(pin.busStopCode === busStopCode && pin.serviceNo === serviceNo)
        );
      }
      return [{ busStopCode, serviceNo }, ...prev];
    });
  }, []);

  const recordRecentStop = useCallback((busStopCode: string) => {
    setRecentStopCodes((prev) => {
      const filtered = prev.filter((code) => code !== busStopCode);
      return [busStopCode, ...filtered].slice(0, 6);
    });
  }, []);

  return {
    favouriteStops,
    pinnedServices,
    recentStopCodes,
    isStopFavourite,
    toggleFavouriteStop,
    updateStopNickname,
    removeFavouriteStop,
    isServicePinned,
    togglePinnedService,
    recordRecentStop,
  };
}
