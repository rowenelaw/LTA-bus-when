import { Bus, Compass, Moon, Star, Sun } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ArrivalBoard } from './components/ArrivalBoard';
import { DirectoryView } from './components/DirectoryView';
import { FavouritesSidebar } from './components/FavouritesSidebar';
import { FavouritesView } from './components/FavouritesView';
import { SearchStopBar } from './components/SearchStopBar';
import { AppView, TopBar } from './components/TopBar';
import { useFavourites } from './hooks/useFavourites';
import { fetchBusArrivals } from './services/busApi';
import { BusArrivalResponse } from './types/bus';

const AUTO_REFRESH_SECONDS = 20;
const THEME_STORAGE_KEY = 'nextstop_sg_theme';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('arrivals');
  const [activeStopCode, setActiveStopCode] = useState<string>('09048');
  const [arrivalData, setArrivalData] = useState<BusArrivalResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [secondsToRefresh, setSecondsToRefresh] = useState<number>(AUTO_REFRESH_SECONDS);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const {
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
  } = useFavourites();

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  const loadArrivals = useCallback(async (stopCode: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchBusArrivals(stopCode);
      setArrivalData(response);
      setNowMs(Date.now());
      setSecondsToRefresh(AUTO_REFRESH_SECONDS);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not retrieve arrival timings for this bus stop.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadArrivals(activeStopCode);
  }, [activeStopCode, loadArrivals]);

  // 1-second ticker for clock + auto-refresh countdown
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
      setSecondsToRefresh((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (secondsToRefresh === 0) {
      loadArrivals(activeStopCode);
    }
  }, [secondsToRefresh, activeStopCode, loadArrivals]);

  function handleSelectStop(busStopCode: string) {
    setActiveStopCode(busStopCode);
    recordRecentStop(busStopCode);
    setActiveView('arrivals');
  }

  function handleManualRefresh() {
    loadArrivals(activeStopCode);
  }

  const activeFav = favouriteStops.find(
    (fav) => fav.busStopCode === activeStopCode
  );

  return (
    <div className="min-h-screen bg-[#F6F7F9] pb-20 text-slate-900 md:pb-12 dark:bg-[#0B111A] dark:text-slate-100">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onRefresh={handleManualRefresh}
        isRefreshing={isLoading}
      />

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        {activeView === 'arrivals' && (
          <div className="space-y-6">
            {/* Hero Search & Toolbar */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#131B26]">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white [text-wrap:balance]">
                    Singapore Live Bus Arrivals
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Enter any 5-digit LTA bus stop code, road name, or MRT station to check real-time bus timings.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDark((prev) => !prev)}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {isDark ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                      <span>Daylight Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      <span>Night Mode</span>
                    </>
                  )}
                </button>
              </div>

              <SearchStopBar
                activeStopCode={activeStopCode}
                recentStopCodes={recentStopCodes}
                onSelectStop={handleSelectStop}
              />
            </section>

            {/* Primary Content Split: Arrival Board + Favourites Rail */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
              <ArrivalBoard
                arrivalData={arrivalData}
                isLoading={isLoading}
                error={error}
                nowMs={nowMs}
                secondsToRefresh={secondsToRefresh}
                isStopFavourite={
                  arrivalData ? isStopFavourite(arrivalData.busStopCode) : false
                }
                stopNickname={activeFav?.nickname}
                onToggleFavouriteStop={() => {
                  if (arrivalData) {
                    toggleFavouriteStop(arrivalData.stop);
                  }
                }}
                isServicePinned={isServicePinned}
                onTogglePinService={togglePinnedService}
                onRetry={handleManualRefresh}
              />

              <FavouritesSidebar
                favouriteStops={favouriteStops}
                pinnedServices={pinnedServices}
                activeStopCode={activeStopCode}
                onSelectStop={handleSelectStop}
                onRemoveStop={removeFavouriteStop}
                onManageFavourites={() => setActiveView('favourites')}
              />
            </div>
          </div>
        )}

        {activeView === 'favourites' && (
          <FavouritesView
            favouriteStops={favouriteStops}
            pinnedServices={pinnedServices}
            onOpenStop={handleSelectStop}
            onUpdateNickname={updateStopNickname}
            onRemoveStop={removeFavouriteStop}
            onUnpinService={togglePinnedService}
            onBrowseDirectory={() => setActiveView('directory')}
          />
        )}

        {activeView === 'directory' && (
          <DirectoryView
            isStopFavourite={isStopFavourite}
            onToggleFavouriteStop={toggleFavouriteStop}
            onOpenStop={handleSelectStop}
          />
        )}
      </main>

      <footer className="mx-auto mt-12 max-w-7xl border-t border-slate-200 px-4 py-6 text-xs text-slate-500 sm:px-6 lg:px-8 dark:border-slate-800 dark:text-slate-400">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>NextStop SG · Singapore Commuter Bus Arrival Tracker</span>
          <span>
            {arrivalData?.source === 'live'
              ? 'Connected to LTA DataMall BusArrival v3'
              : 'Preview timings · Configure LTA_ACCOUNT_KEY for live LTA DataMall v3'}
          </span>
        </div>
      </footer>

      {/* Mobile Thumb-Zone Bottom Navigation (<= 15% sticky height cap) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-14 grid-cols-3 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-[#0B111A]/95"
      >
        <button
          type="button"
          onClick={() => setActiveView('arrivals')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeView === 'arrivals'
              ? 'text-[#0055B8] dark:text-sky-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Bus className="h-5 w-5" aria-hidden="true" />
          <span>Arrivals</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('favourites')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeView === 'favourites'
              ? 'text-[#0055B8] dark:text-sky-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Star className="h-5 w-5" aria-hidden="true" />
          <span>Favourites ({favouriteStops.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('directory')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeView === 'directory'
              ? 'text-[#0055B8] dark:text-sky-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Compass className="h-5 w-5" aria-hidden="true" />
          <span>Directory</span>
        </button>
      </nav>
    </div>
  );
}
