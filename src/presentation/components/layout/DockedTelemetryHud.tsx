'use client';

import React, { useState } from 'react';
import { useRootStore } from '@/presentation/stores';

export const DockedTelemetryHud: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  const readings = useRootStore((s) => s.currentReadings);
  const inversionHeight = useRootStore((s) => s.inversionHeightMeters);
  const selectedHour = useRootStore((s) => s.selectedHour);
  const diurnalCurve = useRootStore((s) => s.diurnalCurve);

  const currentHourData = diurnalCurve?.[selectedHour];
  const temp = currentHourData?.temperatureC ?? 14;
  const humidity = currentHourData?.relativeHumidityPct ?? 72;
  const wind = currentHourData?.windSpeedKmh ?? 6.2;
  const dispersion = currentHourData?.dispersionIndex ?? (inversionHeight < 250 ? 'poor' : 'moderate');

  return (
    <div
      role="region"
      aria-label="Docked Telemetry and Atmospheric HUD"
      className="rounded-2xl border border-border bg-card/90 shadow-xl backdrop-blur-md p-3 sm:p-4 text-card-foreground transition-all duration-150"
    >
      <div className="flex items-center justify-between pb-2 border-b border-border mb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-sans font-bold text-xs uppercase tracking-wider text-foreground">
            Aerosol & Meteorological Telemetry
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          aria-expanded={isExpanded}
          className="text-[11px] font-mono text-muted-foreground hover:text-foreground px-2 py-1 rounded border border-border bg-secondary/40 min-h-[36px]"
        >
          {isExpanded ? 'Collapse' : 'Expand'}
        </button>
      </div>

      {isExpanded && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 font-mono text-xs">
          <div className="p-2 rounded-lg bg-secondary/30 border border-border/50">
            <span className="text-muted-foreground text-[10px] block uppercase">PM2.5 Mass</span>
            <span className="font-bold text-foreground text-sm">{readings.pm25 ?? 380} µg/m³</span>
          </div>

          <div className="p-2 rounded-lg bg-secondary/30 border border-border/50">
            <span className="text-muted-foreground text-[10px] block uppercase">PM10 Coarse</span>
            <span className="font-bold text-foreground text-sm">{readings.pm10 ?? 540} µg/m³</span>
          </div>

          <div className="p-2 rounded-lg bg-secondary/30 border border-border/50">
            <span className="text-muted-foreground text-[10px] block uppercase">NO2 Exhaust</span>
            <span className="font-bold text-foreground text-sm">{readings.no2 ?? 85} µg/m³</span>
          </div>

          <div className="p-2 rounded-lg bg-secondary/30 border border-border/50">
            <span className="text-muted-foreground text-[10px] block uppercase">Temperature</span>
            <span className="font-bold text-foreground text-sm">{temp.toFixed(1)} °C</span>
          </div>

          <div className="p-2 rounded-lg bg-secondary/30 border border-border/50">
            <span className="text-muted-foreground text-[10px] block uppercase">Humidity</span>
            <span className="font-bold text-foreground text-sm">{humidity.toFixed(0)} %</span>
          </div>

          <div className="p-2 rounded-lg bg-secondary/30 border border-border/50">
            <span className="text-muted-foreground text-[10px] block uppercase">Wind & Mixing</span>
            <span className="font-bold text-foreground text-sm">
              {wind.toFixed(1)} km/h · {dispersion}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
