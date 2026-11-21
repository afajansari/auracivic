'use client';

import React from 'react';
import { useRootStore } from '@/presentation/stores';
import { Clock, ShieldAlert, Sparkles } from 'lucide-react';

export const DiurnalScrubber24H: React.FC = () => {
  const selectedHour = useRootStore((s) => s.selectedTimelineHour);
  const setSelectedTimelineHour = useRootStore((s) => s.setSelectedTimelineHour);
  const setSelectedHour = useRootStore((s) => s.setSelectedHour);

  const handleHourChange = (newHour: number) => {
    const clamped = Math.max(0, Math.min(23, Math.floor(newHour)));
    setSelectedTimelineHour(clamped);
    setSelectedHour(clamped);
  };

  const isMorningDanger = selectedHour >= 6 && selectedHour <= 9;
  const isAerationWindow = selectedHour >= 12 && selectedHour <= 15;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      handleHourChange(selectedHour + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      handleHourChange(selectedHour - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleHourChange(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      handleHourChange(23);
    }
  };

  return (
    <div className="p-4 rounded-xl border border-border bg-card space-y-3" role="region" aria-label="24-Hour Diurnal Timeline Scrubber">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">Diurnal Exposure Timeline Scrubber</span>
        </div>
        <div className="flex items-center gap-2">
          {isMorningDanger && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/15 text-red-500 border border-red-500/30">
              <ShieldAlert className="w-3.5 h-3.5" />
              Inversion Danger
            </span>
          )}
          {isAerationWindow && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              Aeration Window
            </span>
          )}
          <span className="text-sm font-mono font-bold text-foreground bg-muted px-2.5 py-1 rounded-md">
            {selectedHour.toString().padStart(2, '0')}:00 IST
          </span>
        </div>
      </div>

      <div className="relative pt-2 pb-1">
        <input
          type="range"
          min="0"
          max="23"
          step="1"
          value={selectedHour}
          onChange={(e) => handleHourChange(parseInt(e.target.value, 10))}
          onKeyDown={handleKeyDown}
          aria-label="Select hour of the day (0 to 23)"
          aria-valuemin={0}
          aria-valuemax={23}
          aria-valuenow={selectedHour}
          aria-valuetext={`${selectedHour}:00 IST`}
          className="w-full min-h-[44px] accent-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        />

        <div className="flex justify-between text-[11px] font-mono text-muted-foreground px-1 select-none">
          <span>00:00</span>
          <span className="text-red-500 font-semibold">06:00 (Trap)</span>
          <span className="text-emerald-500 font-semibold">13:00 (Clean)</span>
          <span>18:00</span>
          <span>23:00</span>
        </div>
      </div>
    </div>
  );
};
