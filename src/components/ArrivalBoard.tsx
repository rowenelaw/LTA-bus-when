import { Clock, Search, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BusArrivalResponse } from '../types/bus';
import { BusServiceRow } from './BusServiceRow';

export type ServiceFilterMode = 'all' | 'pinned' | 'wab' | 'dd';

interface ArrivalBoardProps {
  arrivalData: BusArrivalResponse | null;
  isLoading: boolean;
  error: string | null;
  nowMs: number;
  secondsToRefresh: number;
  isStopFavourite: boolean;
  stopNickname?: string;
  onToggleFavouriteStop: () => void;
  isServicePinned: (busStopCode: string, serviceNo: string) => boolean;
  onTogglePinService: (busStopCode: string, serviceNo: string) => void;
  onRetry: () => void;
}

export function ArrivalBoard({
  arrivalData,
  isLoading,
  error,
  nowMs,
  secondsToRefresh,
  isStopFavourite,
  stopNickname,
  onToggleFavouriteStop,
  isServicePinned,
  onTogglePinService,
  onRetry,
}: ArrivalBoardProps) {
  const [filterMode, setFilterMode] = useState<ServiceFilterMode>('all');
  const [serviceFilter, setServiceFilter] = useState('');

  const filteredServices = useMemo(() => {
    if (!arrivalData) return [];

    const query = serviceFilter.trim().toLowerCase();

    const list = arrivalData.services.filter((svc) => {
      if (query && !svc.serviceNo.toLowerCase().includes(query)) {
        return false;
      }
      if (filterMode === 'pinned') {
        return isServicePinned(arrivalData.busStopCode, svc.serviceNo);
      }
      if (filterMode === 'wab') {
        return svc.nextBus.feature === 'WAB';
      }
      if (filterMode === 'dd') {
        return svc.nextBus.type === 'DD';
      }
      return true;
    });

    // Float pinned services to the top when viewing All
    if (filterMode === 'all') {
      return [...list].sort((a, b) => {
        const aPinned = isServicePinned(arrivalData.busStopCode, a.serviceNo) ? 0 : 1;
        const bPinned = isServicePinned(arrivalData.busStopCode, b.serviceNo) ? 0 : 1;
        return aPinned - bPinned;
      });
    }

    return list;
  }, [arrivalData, filterMode, serviceFilter, isServicePinned]);

  if (error) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#131B26]">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Unable to load arrival timings
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0055B8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#004494]"
        >
          Try again
        </button>
      </section>
    );
  }

  if (isLoading && !arrivalData) {
    return (
      <section
        aria-label="Loading bus arrivals"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131B26]"
      >
        <div className="border-b border-slate-200 p-6 dark:border-slate-800">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-7 w-64 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-2 h-4 w-48 animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-[72px] animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
                <div>
                  <div className="h-4 w-36 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="mt-2 h-3 w-28 animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
                </div>
              </div>
              <div className="h-7 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!arrivalData) return null;

  const { stop, fetchedAt } = arrivalData;
  const lastUpdatedStr = new Date(fetchedAt).toLocaleTimeString('en-SG', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const filterTabs: { id: ServiceFilterMode; label: string }[] = [
    { id: 'all', label: 'All Services' },
    { id: 'pinned', label: 'Pinned' },
    { id: 'wab', label: 'Wheelchair' },
    { id: 'dd', label: 'Double Deck' },
  ];

  return (
    <section
      aria-label={`Bus arrivals for ${stop.description}`}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131B26]"
    >
      {/* Stop Header */}
      <div className="border-b border-slate-200 px-4 py-5 sm:px-6 dark:border-slate-800">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono text-sm font-bold text-[#0055B8] tabular-nums dark:text-sky-400">
                Stop {stop.busStopCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{stop.roadName}</span>
              <span aria-hidden="true">·</span>
              <span>{stop.region}</span>
              {stop.nearbyMrt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Near {stop.nearbyMrt}</span>
                </>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {stop.description}
              </h2>
              {stopNickname && (
                <span className="text-sm font-medium text-[#0055B8] dark:text-sky-400">
                  Saved as {stopNickname}
                </span>
              )}
            </div>

            {arrivalData.source === 'live' ? (
              <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Live feed · LTA DataMall v3 (refreshes every 20s)
              </p>
            ) : (
              arrivalData.statusNote && (
                <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                  {arrivalData.statusNote}
                </p>
              )
            )}
          </div>

          <button
            type="button"
            onClick={onToggleFavouriteStop}
            aria-label={
              isStopFavourite
                ? `Remove ${stop.description} from favourites`
                : `Save ${stop.description} to favourites`
            }
            aria-pressed={isStopFavourite}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055B8] ${
              isStopFavourite
                ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Star
              className={`h-4 w-4 ${
                isStopFavourite ? 'fill-amber-400 text-amber-500' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <span>{isStopFavourite ? 'Saved' : 'Save Stop'}</span>
          </button>
        </div>

        {/* Filter & Refresh Metadata Row */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filter bus services"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
          >
            {filterTabs.map((tab) => {
              const active = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilterMode(tab.id)}
                  className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                placeholder="Filter bus no."
                aria-label="Filter by bus service number"
                className="h-9 w-32 rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-[#0055B8] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>{lastUpdatedStr}</span>
              <span aria-hidden="true">·</span>
              <span>{secondsToRefresh}s</span>
            </div>
          </div>
        </div>
      </div>

      {/* Service Rows */}
      {filteredServices.length > 0 ? (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredServices.map((service) => (
            <BusServiceRow
              key={service.serviceNo}
              service={service}
              nowMs={nowMs}
              isPinned={isServicePinned(arrivalData.busStopCode, service.serviceNo)}
              onTogglePin={() => onTogglePinService(arrivalData.busStopCode, service.serviceNo)}
            />
          ))}
        </div>
      ) : (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            No bus services match this filter
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {filterMode === 'pinned'
              ? 'Star any bus service row at this stop to pin it for quick morning checks.'
              : 'Clear your service filter or switch back to All Services.'}
          </p>
          {(filterMode !== 'all' || serviceFilter) && (
            <button
              type="button"
              onClick={() => {
                setFilterMode('all');
                setServiceFilter('');
              }}
              className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Show All Services
            </button>
          )}
        </div>
      )}
    </section>
  );
}
