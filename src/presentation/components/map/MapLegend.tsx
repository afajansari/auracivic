import React from 'react';

const CPCB_BANDS = [
  { label: 'Good (0-50)', color: '#00b050' },
  { label: 'Satisfactory (51-100)', color: '#70ad47' },
  { label: 'Moderate (101-200)', color: '#eab308' },
  { label: 'Poor (201-300)', color: '#ea580c' },
  { label: 'Very Poor (301-400)', color: '#dc2626' },
  { label: 'Severe (401-500+)', color: '#991b1b' },
];

export const MapLegend: React.FC = () => {
  return (
    <div
      aria-label="Air quality index legend and map landmarks"
      className="rounded-xl border border-border bg-card/80 p-3 shadow-md backdrop-blur-md text-card-foreground text-xs font-sans"
    >
      <div className="font-semibold text-foreground mb-2 tracking-tight">
        CPCB NAQI Severity Bands
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3 font-mono text-[11px]">
        {CPCB_BANDS.map((band) => (
          <div key={band.label} className="flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full flex-shrink-0 shadow-sm"
              style={{ backgroundColor: band.color }}
              aria-hidden="true"
            />
            <span className="truncate text-muted-foreground">{band.label}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-border pt-2 flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-emerald-500/80 inline-block rounded" />
          <span>72-Vertex NCR Border</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-cyan-400 inline-block rounded" />
          <span>Yamuna River Course</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-amber-800/40 border border-amber-600/60 inline-block" />
          <span>Biomass AOD Plume</span>
        </div>
      </div>
    </div>
  );
};
