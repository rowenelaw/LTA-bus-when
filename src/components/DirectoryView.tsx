import { ArrowRight, Search, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getAllBusStops } from '../services/busApi';
import { BusStop, Region } from '../types/bus';

interface DirectoryViewProps {
  isStopFavourite: (busStopCode: string) => boolean;
  onToggleFavouriteStop: (stop: BusStop) => void;
  onOpenStop: (busStopCode: string) => void;
}

const REGIONS: ('All' | Region)[] = [
  'All',
  'Central',
  'East',
  'West',
  'North',
  'North-East',
];

export function DirectoryView({
  isStopFavourite,
  onToggleFavouriteStop,
  onOpenStop,
}: DirectoryViewProps) {
  const [regionFilter, setRegionFilter] = useState<'All' | Region>('All');
  const [query, setQuery] = useState('');

  const allStops = useMemo(() => getAllBusStops(), []);

  const filteredStops = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allStops.filter((stop) => {
      if (regionFilter !== 'All' && stop.region !== regionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        stop.busStopCode.includes(q) ||
        stop.description.toLowerCase().includes(q) ||
        stop.roadName.toLowerCase().includes(q) ||
        (stop.nearbyMrt && stop.nearbyMrt.toLowerCase().includes(q)) ||
        stop.services.some((s) => s.toLowerCase() === q)
      );
    });
  }, [allStops, query, regionFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Singapore Bus Stop Directory
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Explore major MRT interchanges and roadside stops across Singapore by region or service number.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-[#131B26]">
        <div
          role="tablist"
          aria-label="Filter bus stops by region"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
        >
          {REGIONS.map((region) => {
            const active = regionFilter === region;
            return (
              <button
                key={region}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRegionFilter(region)}
                className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {region}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by code, MRT, road, or bus..."
            aria-label="Filter directory"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0055B8] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Directory List */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131B26]">
        {filteredStops.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No bus stops match your filter criteria.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredStops.map((stop) => {
              const saved = isStopFavourite(stop.busStopCode);
              return (
                <li
                  key={stop.busStopCode}
                  className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-slate-800/30"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono text-sm font-bold text-[#0055B8] tabular-nums dark:text-sky-400">
                        {stop.busStopCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{stop.roadName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{stop.region}</span>
                      {stop.nearbyMrt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{stop.nearbyMrt}</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
                      {stop.description}
                    </h2>
                    <p className="mt-1 truncate font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      Services: {stop.services.join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFavouriteStop(stop)}
                      aria-label={
                        saved
                          ? `Remove ${stop.description} from favourites`
                          : `Save ${stop.description} to favourites`
                      }
                      aria-pressed={saved}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        saved
                          ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200'
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          saved ? 'fill-amber-400 text-amber-500' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{saved ? 'Saved' : 'Save'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenStop(stop.busStopCode)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                    >
                      <span>View Arrivals</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
