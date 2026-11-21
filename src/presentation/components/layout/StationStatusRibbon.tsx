'use client';

import React from 'react';
import { useRootStore } from '@/presentation/stores';
import { getCpcbColorByAqi } from '@/presentation/components/map/StationPin';

export const StationStatusRibbon: React.FC = () => {
  const activeStationId = useRootStore((s) => s.activeStationId);
  const stations = useRootStore((s) => s.stations);
  const aqiResult = useRootStore((s) => s.aqiResult);
  const inversionHeight = useRootStore((s) => s.inversionHeightMeters);
  const opticalVisibility = useRootStore((s) => s.opticalVisibility);

  const activeStation = stations.find((s) => s.stationId === activeStationId) ?? stations[0];
  const aqiValue = aqiResult?.aqi ?? activeStation?.typicalWinterAqi ?? 420;
  const aqiColor = getCpcbColorByAqi(aqiValue);

  return (
    <aside
      aria-label="Active CAAQMS Station Live Status Ribbon"
      className="h-12 min-h-12 px-4 flex items-center justify-between gap-4 overflow-x-auto border-b border-border bg-card text-card-foreground select-none scrollbar-none"
    >
      {/* Active Station Identity */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ backgroundColor: aqiColor }} />
        <span className="font-sans font-bold text-xs truncate max-w-[150px] sm:max-w-[220px]">
          {activeStation?.stationName ?? 'Delhi NCR'}
        </span>
        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground uppercase">
          {activeStation?.zone ?? 'Central'}
        </span>
      </div>

      {/* Real-time Environmental Metrics */}
      <div className="flex items-center gap-4 sm:gap-6 font-mono text-[11px] flex-shrink-0">
        {/* CPCB AQI Badge */}
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground text-[10px] hidden md:inline">AQI:</span>
          <span
            className="px-2 py-0.5 rounded font-bold text-white text-[11px] shadow-sm"
            style={{ backgroundColor: aqiColor }}
          >
            {aqiValue} {aqiResult?.category ?? 'Severe'}
          </span>
        </div>

        {/* Inversion Layer Mixing Height */}
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground text-[10px] hidden sm:inline">Inversion:</span>
          <span className={`font-semibold ${inversionHeight < 250 ? 'text-amber-500' : 'text-foreground'}`}>
            {inversionHeight}m
          </span>
        </div>

        {/* Optical Visual Range */}
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground text-[10px] hidden sm:inline">Visibility:</span>
          <span className="font-semibold text-foreground">
            {opticalVisibility?.visibilityKm?.toFixed(1) ?? '1.2'} km
          </span>
        </div>

        {/* Hotspot Flag */}
        {activeStation?.isPollutionHotspot && (
          <span className="px-2 py-0.5 rounded bg-red-500/15 text-red-500 border border-red-500/30 font-bold text-[10px] uppercase hidden lg:inline">
            Hotspot
          </span>
        )}
      </div>
    </aside>
  );
};
