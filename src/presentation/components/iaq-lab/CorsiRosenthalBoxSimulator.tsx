'use client';

import React, { useState } from 'react';
import { Wind } from 'lucide-react';
import { DecayCurveChart } from './DecayCurveChart';

interface CorsiRosenthalBoxSimulatorProps {
  initialOutdoorPm25?: number;
  initialRoomVolumeM3?: number;
}

export const CorsiRosenthalBoxSimulator: React.FC<CorsiRosenthalBoxSimulatorProps> = ({
  initialOutdoorPm25 = 350,
  initialRoomVolumeM3 = 60,
}) => {
  const [filterCount, setFilterCount] = useState<2 | 4 | 5>(4);
  const [hasShroud, setHasShroud] = useState(true);
  const [fanWatts, setFanWatts] = useState<55 | 70>(55);
  const [roomVolumeM3, setRoomVolumeM3] = useState(initialRoomVolumeM3);

  const baseCadr = filterCount === 2 ? 280 : filterCount === 4 ? 460 : 520;
  const fanBonus = fanWatts === 70 ? 40 : 0;
  const shroudMultiplier = hasShroud ? 1.15 : 0.85;
  const totalCadr = Math.round((baseCadr + fanBonus) * shroudMultiplier);

  const filterCost = filterCount * 650;
  const fanCost = fanWatts === 55 ? 1200 : 1600;
  const materialsCost = 250;
  const totalCost = filterCost + fanCost + materialsCost;

  const aer = 0.5;
  const kDep = 0.2;
  const cadrRemovalRate = totalCadr / Math.max(10, roomVolumeM3);
  const totalRemovalRate = Number((aer + kDep + cadrRemovalRate).toFixed(2));
  const ach = totalRemovalRate;
  const halfLifeMins = Number(((Math.LN2 / totalRemovalRate) * 60).toFixed(1));
  const equilibriumPm25 = Math.round((initialOutdoorPm25 * 0.45 * aer) / totalRemovalRate);

  return (
    <div className="p-4 sm:p-5 rounded-xl border border-border bg-card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Wind className="w-5 h-5 text-primary" />
            <span>DIY Corsi-Rosenthal Box Simulator (Indian Edition)</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            4-filter cube configuration delivers commercial-grade ~480 m³/h CADR at 85% lower cost.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-muted-foreground">Est. Build Cost:</span>
          <div className="text-lg font-bold font-mono text-emerald-500">₹{totalCost.toLocaleString('en-IN')} INR</div>
          <span className="text-[10px] text-muted-foreground line-through">Commercial: ₹24,000 INR</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-foreground mb-1.5">MERV-13 Filter Pleats</label>
          <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Filter Count">
            {[2, 4, 5].map((cnt) => (
              <button
                key={cnt}
                type="button"
                role="radio"
                aria-checked={filterCount === cnt}
                tabIndex={0}
                onClick={() => setFilterCount(cnt as 2 | 4 | 5)}
                className={`min-h-[44px] py-1.5 px-2 rounded-lg border text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                  filterCount === cnt ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-background'
                }`}
              >
                {cnt} Filters
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-foreground mb-1.5">Box Fan Power Rating</label>
          <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Fan Power">
            {[55, 70].map((w) => (
              <button
                key={w}
                type="button"
                role="radio"
                aria-checked={fanWatts === w}
                tabIndex={0}
                onClick={() => setFanWatts(w as 55 | 70)}
                className={`min-h-[44px] py-1.5 px-2 rounded-lg border text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                  fanWatts === w ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-background'
                }`}
              >
                {w}W Fan
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            role="switch"
            aria-checked={hasShroud}
            tabIndex={0}
            onClick={() => setHasShroud(!hasShroud)}
            className={`w-full min-h-[44px] p-2 rounded-lg border text-xs font-medium flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
              hasShroud ? 'border-primary bg-primary/10 text-foreground' : 'border-border bg-background text-muted-foreground'
            }`}
          >
            <span>Cardboard Shroud (+15% flow)</span>
            <span className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${hasShroud ? 'bg-primary text-primary-foreground' : ''}`}>
              {hasShroud && '✓'}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
        <div className="p-2.5 rounded-lg border border-border bg-background">
          <span className="block text-[11px] text-muted-foreground">Clean Air Delivery (CADR)</span>
          <span className="text-lg font-bold font-mono text-primary">{totalCadr} m³/h</span>
        </div>
        <div className="p-2.5 rounded-lg border border-border bg-background">
          <span className="block text-[11px] text-muted-foreground">Air Changes/Hr (ACH)</span>
          <span className="text-lg font-bold font-mono text-foreground">{ach.toFixed(1)} /hr</span>
        </div>
        <div className="p-2.5 rounded-lg border border-border bg-background">
          <span className="block text-[11px] text-muted-foreground">50% Particulate Half-Life</span>
          <span className="text-lg font-bold font-mono text-emerald-500">{halfLifeMins} mins</span>
        </div>
        <div className="p-2.5 rounded-lg border border-border bg-background">
          <span className="block text-[11px] text-muted-foreground">Equilibrium PM2.5</span>
          <span className="text-lg font-bold font-mono text-foreground">{equilibriumPm25} µg/m³</span>
        </div>
      </div>

      <DecayCurveChart
        initialPm25={initialOutdoorPm25}
        equilibriumPm25={equilibriumPm25}
        totalRemovalRate={totalRemovalRate}
      />
    </div>
  );
};
