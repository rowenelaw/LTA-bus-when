import { Accessibility, ChevronDown, Star } from 'lucide-react';
import { useState } from 'react';
import { formatClockTime, formatMinutesLabel } from '../services/busApi';
import { BusLoad, BusServiceArrival, BusType, NextBusSlot } from '../types/bus';

interface BusServiceRowProps {
  service: BusServiceArrival;
  nowMs: number;
  isPinned: boolean;
  onTogglePin: () => void;
}

const LOAD_META: Record<
  BusLoad,
  { label: string; textClass: string; barClass: string }
> = {
  SEA: {
    label: 'Seats',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    barClass: 'bg-emerald-600 dark:bg-emerald-400',
  },
  SDA: {
    label: 'Standing',
    textClass: 'text-amber-700 dark:text-amber-400',
    barClass: 'bg-amber-600 dark:bg-amber-400',
  },
  LSD: {
    label: 'Limited',
    textClass: 'text-red-700 dark:text-red-400',
    barClass: 'bg-red-600 dark:bg-red-400',
  },
};

const TYPE_LABEL: Record<BusType, string> = {
  DD: 'Double Deck',
  SD: 'Single Deck',
  BD: 'Bendy Bus',
};

const TYPE_SHORT: Record<BusType, string> = {
  DD: 'DD',
  SD: 'SD',
  BD: 'BD',
};

function renderCompactSlot(slot: NextBusSlot | null, nowMs: number, orderLabel: string) {
  if (!slot) {
    return (
      <div className="flex flex-col items-end text-right">
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          {orderLabel}
        </span>
        <span className="font-mono text-sm text-slate-400 tabular-nums dark:text-slate-600">
          —
        </span>
      </div>
    );
  }

  const eta = formatMinutesLabel(slot.estimatedArrival, nowMs);
  const load = LOAD_META[slot.load];

  return (
    <div className="flex flex-col items-end text-right">
      <span className="text-[11px] text-slate-500 dark:text-slate-400">
        {orderLabel} · {TYPE_SHORT[slot.type]}
      </span>
      <span className="font-mono text-sm font-semibold text-slate-800 tabular-nums dark:text-slate-200">
        {eta.label}
      </span>
      <span className={`text-[11px] font-medium ${load.textClass}`}>
        {load.label}
      </span>
    </div>
  );
}

export function BusServiceRow({
  service,
  nowMs,
  isPinned,
  onTogglePin,
}: BusServiceRowProps) {
  const [expanded, setExpanded] = useState(false);

  const primaryEta = formatMinutesLabel(service.nextBus.estimatedArrival, nowMs);
  const primaryLoad = LOAD_META[service.nextBus.load];
  const primaryClock = formatClockTime(service.nextBus.estimatedArrival);

  return (
    <div className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
      <div className="flex flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        {/* Service Number & Route Metadata */}
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-12 w-[72px] shrink-0 items-center justify-center rounded-lg bg-slate-900 font-mono text-lg font-bold tracking-tight text-white tabular-nums dark:bg-slate-800 dark:text-sky-300">
            {service.serviceNo}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-base font-semibold text-slate-900 dark:text-white">
                To {service.destinationName}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {service.operator}
              </span>
              <span aria-hidden="true">·</span>
              <span>{TYPE_LABEL[service.nextBus.type]}</span>
              {service.nextBus.feature === 'WAB' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    <Accessibility className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WAB</span>
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Mobile Pin Action */}
          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={onTogglePin}
              aria-label={
                isPinned
                  ? `Unpin service ${service.serviceNo}`
                  : `Pin service ${service.serviceNo}`
              }
              aria-pressed={isPinned}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800"
            >
              <Star
                className={`h-5 w-5 ${
                  isPinned ? 'fill-amber-400 text-amber-500' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Arrival Timings & Actions */}
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:gap-6 lg:border-t-0 lg:pt-0 dark:border-slate-800/80">
          {/* Primary Next Bus */}
          <div className="flex items-center gap-4">
            <div className="min-w-[88px]">
              <div className="flex items-baseline gap-2">
                <span
                  className={`font-mono text-2xl font-bold tracking-tight tabular-nums ${
                    primaryEta.isArriving
                      ? 'text-[#0055B8] dark:text-sky-400'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {primaryEta.label}
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
                  {primaryClock}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-4 rounded-sm ${primaryLoad.barClass}`}
                />
                <span className={`text-xs font-semibold ${primaryLoad.textClass}`}>
                  {primaryLoad.label}
                </span>
              </div>
            </div>
          </div>

          {/* 2nd & 3rd Buses */}
          <div className="flex items-center gap-5 sm:gap-7">
            {renderCompactSlot(service.nextBus2, nowMs, '2nd')}
            {renderCompactSlot(service.nextBus3, nowMs, '3rd')}
          </div>

          {/* Desktop Pin & Route Expand */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onTogglePin}
              aria-label={
                isPinned
                  ? `Unpin service ${service.serviceNo}`
                  : `Pin service ${service.serviceNo}`
              }
              aria-pressed={isPinned}
              className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-500 lg:flex dark:hover:bg-slate-800"
            >
              <Star
                className={`h-4.5 w-4.5 ${
                  isPinned ? 'fill-amber-400 text-amber-500' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-label={`Toggle route details for service ${service.serviceNo}`}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <ChevronDown
                className={`h-4.5 w-4.5 transition-transform duration-150 ${
                  expanded ? 'rotate-180 text-slate-900 dark:text-white' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Route Schedule & Next Stops */}
      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-xs text-slate-600 sm:px-6 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Key stops ahead:
              </span>
              {service.upcomingStops.map((stopName, i) => (
                <span key={stopName} className="inline-flex items-center gap-2">
                  {i > 0 && (
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      →
                    </span>
                  )}
                  <span>{stopName}</span>
                </span>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              <span>First {service.firstBusTime}</span>
              <span aria-hidden="true">·</span>
              <span>Last {service.lastBusTime}</span>
              <span aria-hidden="true">·</span>
              <span>Freq {service.frequencyRange}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
