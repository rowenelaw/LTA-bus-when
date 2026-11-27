import { RefreshCw } from 'lucide-react';

export type AppView = 'arrivals' | 'favourites' | 'directory';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function TopBar({
  activeView,
  onSelectView,
  onRefresh,
  isRefreshing,
}: TopBarProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'arrivals', label: 'Arrivals' },
    { id: 'favourites', label: 'Favourites' },
    { id: 'directory', label: 'Directory' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B111A]/95">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onSelectView('arrivals')}
          className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0055B8] dark:text-white"
        >
          NextStop SG
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055B8] ${
                  isActive
                    ? 'text-[#0055B8] dark:text-sky-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0055B8] dark:bg-sky-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0055B8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#004494] active:scale-[0.98] disabled:opacity-70 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055B8]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>
    </header>
  );
}
