import { ArrowRight, Check, Pencil, Star, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { getBusStopByCode } from '../services/busApi';
import { FavouriteStop, PinnedService } from '../types/bus';

interface FavouritesViewProps {
  favouriteStops: FavouriteStop[];
  pinnedServices: PinnedService[];
  onOpenStop: (busStopCode: string) => void;
  onUpdateNickname: (busStopCode: string, nickname: string) => void;
  onRemoveStop: (busStopCode: string) => void;
  onUnpinService: (busStopCode: string, serviceNo: string) => void;
  onBrowseDirectory: () => void;
}

export function FavouritesView({
  favouriteStops,
  pinnedServices,
  onOpenStop,
  onUpdateNickname,
  onRemoveStop,
  onUnpinService,
  onBrowseDirectory,
}: FavouritesViewProps) {
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [draftNickname, setDraftNickname] = useState('');

  function startEditing(stop: FavouriteStop) {
    setEditingCode(stop.busStopCode);
    setDraftNickname(stop.nickname ?? '');
  }

  function saveNickname(busStopCode: string) {
    onUpdateNickname(busStopCode, draftNickname);
    setEditingCode(null);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Saved Bus Stops &amp; Services
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Organize your daily Singapore commute stops, add custom labels, and manage pinned bus numbers.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseDirectory}
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#131B26] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span>Browse Stop Directory</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Saved Stops List */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131B26]">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Favourite Stops ({favouriteStops.length})
          </h2>
        </div>

        {favouriteStops.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Star className="mx-auto h-7 w-7 text-slate-300 dark:text-slate-600" aria-hidden="true" />
            <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
              No saved bus stops
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Search any 5-digit bus stop code or explore the directory to save your frequent stops.
            </p>
            <button
              type="button"
              onClick={onBrowseDirectory}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0055B8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004494]"
            >
              Explore Bus Stops
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {favouriteStops.map((fav) => {
              const isEditing = editingCode === fav.busStopCode;
              const stopPins = pinnedServices.filter(
                (pin) => pin.busStopCode === fav.busStopCode
              );

              return (
                <li
                  key={fav.busStopCode}
                  className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono text-sm font-bold text-[#0055B8] tabular-nums dark:text-sky-400">
                        {fav.busStopCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{fav.roadName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{fav.region}</span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                        {fav.description}
                      </h3>
                      {!isEditing && fav.nickname && (
                        <span className="text-sm font-medium text-[#0055B8] dark:text-sky-400">
                          — {fav.nickname}
                        </span>
                      )}
                    </div>

                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          saveNickname(fav.busStopCode);
                        }}
                        className="mt-3 flex flex-wrap items-center gap-2"
                      >
                        <input
                          type="text"
                          value={draftNickname}
                          onChange={(e) => setDraftNickname(e.target.value)}
                          placeholder="e.g. Home, Office, Gym"
                          aria-label={`Nickname for ${fav.description}`}
                          maxLength={32}
                          autoFocus
                          className="h-9 w-56 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0055B8] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                        <button
                          type="submit"
                          aria-label="Save label"
                          className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#0055B8] px-3 text-xs font-semibold text-white hover:bg-[#004494]"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCode(null)}
                          aria-label="Cancel editing label"
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Cancel</span>
                        </button>
                      </form>
                    ) : (
                      stopPins.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <span className="font-medium">Pinned buses:</span>
                          {stopPins.map((pin, idx) => (
                            <span
                              key={pin.serviceNo}
                              className="inline-flex items-center gap-1 font-mono font-semibold text-slate-800 dark:text-slate-200"
                            >
                              {idx > 0 && (
                                <span
                                  aria-hidden="true"
                                  className="mr-1 font-sans text-slate-300 dark:text-slate-700"
                                >
                                  ·
                                </span>
                              )}
                              <span>{pin.serviceNo}</span>
                            </span>
                          ))}
                        </div>
                      )
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!isEditing && (
                      <button
                        type="button"
                        onClick={() => startEditing(fav)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{fav.nickname ? 'Edit Label' : 'Add Label'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onRemoveStop(fav.busStopCode)}
                      aria-label={`Remove ${fav.description} from favourites`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-red-400 dark:hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenStop(fav.busStopCode)}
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

      {/* Pinned Services Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131B26]">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Pinned Bus Services ({pinnedServices.length})
          </h2>
        </div>

        {pinnedServices.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No pinned bus services yet. Star any service number on an arrival board to keep it pinned at the top.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {pinnedServices.map((pin) => {
              const stop = getBusStopByCode(pin.busStopCode);
              return (
                <li
                  key={`${pin.busStopCode}-${pin.serviceNo}`}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-3.5"
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-10 w-16 items-center justify-center rounded-lg bg-slate-900 font-mono text-sm font-bold text-white tabular-nums dark:bg-slate-800 dark:text-sky-300">
                      {pin.serviceNo}
                    </span>
                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenStop(pin.busStopCode)}
                        className="text-left text-sm font-semibold text-slate-900 hover:text-[#0055B8] hover:underline dark:text-white dark:hover:text-sky-400"
                      >
                        {stop.description}
                      </button>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums">{stop.busStopCode}</span>
                        <span> · {stop.roadName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUnpinService(pin.busStopCode, pin.serviceNo)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unpin</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenStop(pin.busStopCode)}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#0055B8] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#004494]"
                    >
                      <span>Open</span>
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
