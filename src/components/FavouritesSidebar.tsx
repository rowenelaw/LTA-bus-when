import { ArrowUpRight, Star, Trash2 } from 'lucide-react';
import { FavouriteStop, PinnedService } from '../types/bus';

interface FavouritesSidebarProps {
  favouriteStops: FavouriteStop[];
  pinnedServices: PinnedService[];
  activeStopCode: string;
  onSelectStop: (busStopCode: string) => void;
  onRemoveStop: (busStopCode: string) => void;
  onManageFavourites: () => void;
}

export function FavouritesSidebar({
  favouriteStops,
  pinnedServices,
  activeStopCode,
  onSelectStop,
  onRemoveStop,
  onManageFavourites,
}: FavouritesSidebarProps) {
  return (
    <aside className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131B26]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Saved Stops
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {favouriteStops.length} favourite{favouriteStops.length === 1 ? '' : 's'}
            </p>
          </div>
          <button
            type="button"
            onClick={onManageFavourites}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#0055B8] hover:underline dark:text-sky-400"
          >
            <span>Manage</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {favouriteStops.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <Star className="mx-auto h-6 w-6 text-slate-300 dark:text-slate-600" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
              No saved bus stops yet
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Click Save Stop on any arrival board to pin your daily stops here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {favouriteStops.map((fav) => {
              const isActive = fav.busStopCode === activeStopCode;
              const stopPins = pinnedServices.filter(
                (p) => p.busStopCode === fav.busStopCode
              );

              return (
                <li
                  key={fav.busStopCode}
                  className={`flex items-center justify-between gap-2 px-5 py-3.5 transition-colors ${
                    isActive
                      ? 'bg-sky-50/70 dark:bg-sky-500/10'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectStop(fav.busStopCode)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0055B8] tabular-nums dark:text-sky-400">
                        {fav.busStopCode}
                      </span>
                      {fav.nickname && (
                        <span className="truncate text-xs font-semibold text-slate-700 dark:text-slate-300">
                          · {fav.nickname}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {fav.description}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {fav.roadName}
                      {stopPins.length > 0
                        ? ` · Pinned: ${stopPins.map((p) => p.serviceNo).join(', ')}`
                        : ''}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveStop(fav.busStopCode)}
                    aria-label={`Remove ${fav.description} from saved stops`}
                    className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Commuter Legend */}
      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#131B26]">
        <h3 className="font-display text-xs font-bold tracking-wide text-slate-700 dark:text-slate-300">
          Crowd &amp; Fleet Guide
        </h3>
        <dl className="mt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-400">
              <span className="h-1.5 w-4 rounded-sm bg-emerald-600 dark:bg-emerald-400" />
              <span>Seats</span>
            </dt>
            <dd className="text-slate-500 dark:text-slate-400">Seating available</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-2 font-medium text-amber-700 dark:text-amber-400">
              <span className="h-1.5 w-4 rounded-sm bg-amber-600 dark:bg-amber-400" />
              <span>Standing</span>
            </dt>
            <dd className="text-slate-500 dark:text-slate-400">Standing space only</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-2 font-medium text-red-700 dark:text-red-400">
              <span className="h-1.5 w-4 rounded-sm bg-red-600 dark:bg-red-400" />
              <span>Limited</span>
            </dt>
            <dd className="text-slate-500 dark:text-slate-400">Near full capacity</dd>
          </div>
        </dl>
        <p className="mt-3 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          DD = Double Deck · SD = Single Deck · BD = Bendy · WAB = Wheelchair Accessible
        </p>
      </div>
    </aside>
  );
}
