'use client';

import React from 'react';
import { DiurnalInversionModel } from '@/domain/air-quality/DiurnalInversionModel';
import { Gauge, ArrowUp, ArrowDown, Wind, Thermometer } from 'lucide-react';

interface InversionAltitudeGaugeProps {
  hour?: number;
}

export const InversionAltitudeGauge: React.FC<InversionAltitudeGaugeProps> = ({ hour = 8 }) => {
  const data = DiurnalInversionModel.calculateDiurnalPoint(hour);
  const { mixingHeightMeters, inversionStrengthDeltaC, dispersionIndex, temperatureC, relativeHumidityPct } = data;

  const heightRatio = Math.min(1.0, Math.max(0.05, mixingHeightMeters / 1400));
  const isSevereTrapping = mixingHeightMeters < 250;
  const isOptimalDispersion = mixingHeightMeters > 900;

  const statusText = isSevereTrapping
    ? 'Severe Ground Inversion Cap (Emissions Trapped at Breathing Height)'
    : isOptimalDispersion
    ? 'Full Convective Planetary Mixing (Optimal Air Dilution)'
    : 'Moderate Atmospheric Dispersion Layer';

  return (
    <div
      className="p-4 rounded-xl border border-border bg-card space-y-4"
      role="region"
      aria-label="Atmospheric Boundary Layer and Inversion Gauge"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Atmospheric Boundary Layer Mixing Altitude</h3>
        </div>
        <span className="text-xs font-mono text-muted-foreground">Hour {hour.toString().padStart(2, '0')}:00 IST</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 rounded-lg border border-border bg-background flex flex-col justify-between">
          <span className="text-xs text-muted-foreground">Mixing Height (H_mix)</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-bold font-mono text-foreground">{mixingHeightMeters}</span>
            <span className="text-xs font-mono text-muted-foreground">meters</span>
          </div>
          <div className="w-full bg-muted h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${isSevereTrapping ? 'bg-red-500' : isOptimalDispersion ? 'bg-emerald-500' : 'bg-amber-500'}`}
              style={{ width: `${Math.round(heightRatio * 100)}%` }}
            />
          </div>
        </div>

        <div className="p-3 rounded-lg border border-border bg-background flex flex-col justify-between">
          <span className="text-xs text-muted-foreground">Inversion Strength (ΔT)</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className={`text-2xl font-bold font-mono ${inversionStrengthDeltaC > 2 ? 'text-red-500' : 'text-emerald-500'}`}>
              +{inversionStrengthDeltaC.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-muted-foreground">°C Lid</span>
          </div>
          <span className="text-[11px] text-muted-foreground mt-2">
            {inversionStrengthDeltaC > 2 ? 'Negative thermal lapse cap' : 'Neutral convective lapse'}
          </span>
        </div>

        <div className="p-3 rounded-lg border border-border bg-background flex flex-col justify-between">
          <span className="text-xs text-muted-foreground">Ventilation Coefficient</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-bold font-mono text-foreground">{dispersionIndex}</span>
            <span className="text-xs font-mono text-muted-foreground">m²/s</span>
          </div>
          <span className="text-[11px] text-muted-foreground mt-2">
            {dispersionIndex < 1500 ? 'Low clearing efficiency' : 'High convective clearing'}
          </span>
        </div>
      </div>

      <div
        className={`p-3 rounded-lg border text-xs font-medium flex items-center gap-2 ${
          isSevereTrapping
            ? 'border-red-500/30 bg-red-500/10 text-red-500'
            : isOptimalDispersion
            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
            : 'border-amber-500/30 bg-amber-500/10 text-amber-500'
        }`}
      >
        {isSevereTrapping ? <ArrowDown className="w-4 h-4 shrink-0" /> : <ArrowUp className="w-4 h-4 shrink-0" />}
        <span>{statusText}</span>
      </div>
    </div>
  );
};
