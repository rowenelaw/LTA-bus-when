import { ArrowRight, MapPin, Search, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getBusStopByCode, searchBusStops } from '../services/busApi';
import { BusStop } from '../types/bus';

interface SearchStopBarProps {
  activeStopCode: string;
  recentStopCodes: string[];
  onSelectStop: (busStopCode: string) => void;
}

export function SearchStopBar({
  activeStopCode,
  recentStopCodes,
  onSelectStop,
}: SearchStopBarProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isFiveDigitCode = /^\d{5}$/.test(query.trim());

  const suggestions = useMemo(() => {
    return searchBusStops(query).slice(0, 7);
  }, [query]);

  const exactCodeMatch = useMemo(() => {
    if (!isFiveDigitCode) return null;
    return suggestions.find((s) => s.busStopCode === query.trim()) ?? null;
  }, [isFiveDigitCode, query, suggestions]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSelect(code: string) {
    setErrorMsg(null);
    setQuery('');
    setIsOpen(false);
    onSelectStop(code);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setErrorMsg('Enter a 5-digit bus stop code (e.g. 09048) or a stop name.');
      return;
    }

    if (/^\d{5}$/.test(trimmed)) {
      handleSelect(trimmed);
      return;
    }

    if (suggestions.length > 0) {
      handleSelect(suggestions[0].busStopCode);
      return;
    }

    if (/^\d+$/.test(trimmed) && trimmed.length !== 5) {
      setErrorMsg('Singapore bus stop codes are 5 digits (for example, 09048 or 14141).');
      return;
    }

    setErrorMsg(`No bus stop found matching "${trimmed}". Try a 5-digit stop code.`);
  }

  const recentStops: BusStop[] = useMemo(
    () => recentStopCodes.map((code) => getBusStopByCode(code)),
    [recentStopCodes]
  );

  return (
    <div ref={containerRef} className="relative">
      <form onSubmit={handleSubmit} className="relative">
        <label htmlFor="bus-stop-search" className="sr-only">
          Search by 5-digit bus stop code, road name, or landmark
        </label>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="bus-stop-search"
              type="text"
              inputMode="search"
              value={query}
              onFocus={() => setIsOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Enter 5-digit bus stop code (e.g. 09048) or road / MRT..."
              className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-20 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0055B8] focus:outline-none focus:ring-2 focus:ring-[#0055B8]/15 dark:border-slate-700 dark:bg-[#131B26] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
            />
            <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setErrorMsg(null);
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="hidden sm:inline-block rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
                >
                  /
                </kbd>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex h-12 min-w-[132px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
          >
            <span>Look up</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      {errorMsg && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
          {errorMsg}
        </p>
      )}

      {recentStops.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-300">Recent:</span>
          {recentStops.map((stop, idx) => {
            const isCurrent = stop.busStopCode === activeStopCode;
            return (
              <React.Fragment key={stop.busStopCode}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleSelect(stop.busStopCode)}
                  className={`inline-flex min-h-[28px] items-center gap-1.5 transition-colors hover:text-[#0055B8] dark:hover:text-sky-400 ${
                    isCurrent
                      ? 'font-semibold text-[#0055B8] underline underline-offset-4 dark:text-sky-400'
                      : ''
                  }`}
                >
                  <span className="font-mono tabular-nums">{stop.busStopCode}</span>
                  <span className="max-w-[140px] truncate">{stop.description}</span>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      )}

      {isOpen && (query.trim().length > 0 || suggestions.length > 0) && (
        <div
          role="listbox"
          aria-label="Bus stop suggestions"
          className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#131B26]"
        >
          {isFiveDigitCode && !exactCodeMatch && (
            <button
              type="button"
              onClick={() => handleSelect(query.trim())}
              className="flex w-full items-center justify-between border-b border-slate-100 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-[#0055B8] tabular-nums dark:text-sky-400">
                  {query.trim()}
                </span>
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Look up stop code {query.trim()}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Query live arrival times directly by 5-digit stop code
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </button>
          )}

          {suggestions.length > 0 ? (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {suggestions.map((stop) => (
                <li key={stop.busStopCode}>
                  <button
                    type="button"
                    onClick={() => handleSelect(stop.busStopCode)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-4 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <MapPin
                        className="h-4 w-4 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                            {stop.busStopCode}
                          </span>
                          <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                            {stop.description}
                          </span>
                        </div>
                        <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {stop.roadName}
                          {stop.nearbyMrt ? ` · ${stop.nearbyMrt}` : ''}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                      {stop.services.length} svcs
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            !isFiveDigitCode && (
              <div className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No matching stops in quick directory. Enter any 5-digit bus stop code and press Look up.
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
