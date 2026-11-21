'use client';

import React from 'react';
import { useRootStore } from '@/presentation/stores';
import { Clock, ShieldAlert, Sparkles, Sun, Shield } from 'lucide-react';
import { DiurnalScrubber24H } from './DiurnalScrubber24H';
import { InversionAltitudeGauge } from './InversionAltitudeGauge';
import { DiurnalCurveGraph } from './DiurnalCurveGraph';

export const DiurnalRoutineTimeline: React.FC<{ className?: string }> = ({ className = '' }) => {
  const selectedHour = useRootStore((s) => s.selectedTimelineHour);
  const setSelectedTimelineHour = useRootStore((s) => s.setSelectedTimelineHour);
  const setSelectedHour = useRootStore((s) => s.setSelectedHour);
  const avoidedDoseDeltaUg = useRootStore((s) => s.avoidedDoseDeltaUg);
  const avoidedDoseDeltaPct = useRootStore((s) => s.avoidedDoseDeltaPct);
  const equivalentCigarettesAvoided = useRootStore((s) => s.equivalentCigarettesAvoided);

  const isMorningDanger = selectedHour >= 6 && selectedHour <= 9;
  const isAerationWindow = selectedHour >= 12 && selectedHour <= 15;

  const handleSelectHour = (h: number) => {
    setSelectedTimelineHour(h);
    setSelectedHour(h);
  };

  return (
    <div className={`p-4 sm:p-6 rounded-2xl border border-border bg-card space-y-5 ${className}`} role="region" aria-label="24-Hour Diurnal Exposure Timeline">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">Diurnal 24-Hour Routine Timeline & Exposure Scrubber</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Synchronize your day with atmospheric boundary layer physics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isMorningDanger && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/15 text-red-500 border border-red-500/30 animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5" />
              Thermal Inversion Trapping Active (Stay Indoors)
            </span>
          )}
          {isAerationWindow && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
              <Sun className="w-3.5 h-3.5" />
              Solar Convective Window (Optimal Aeration)
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <DiurnalCurveGraph selectedHour={selectedHour} onSelectHour={handleSelectHour} />
          <DiurnalScrubber24H />
        </div>
        <div className="space-y-4">
          <InversionAltitudeGauge hour={selectedHour} />
        </div>
      </div>

      <div className="p-3 rounded-xl bg-muted/40 border border-border/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-foreground font-medium">
          <Shield className="w-4 h-4 text-primary" />
          <span>Avoided Inhaled Dose Today:</span>
          <span className="font-mono font-bold text-emerald-400">
            {avoidedDoseDeltaUg} µg (-{avoidedDoseDeltaPct}%)
          </span>
        </div>
        <div className="text-muted-foreground font-mono">
          Equivalent to avoiding <span className="font-bold text-primary">{equivalentCigarettesAvoided}</span> cigarettes
        </div>
      </div>
    </div>
  );
};
