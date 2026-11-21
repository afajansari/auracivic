import React from 'react';

export interface SmogChamberHudProps {
  speed: number;
  onSpeedChange: (speed: number) => void;
  inversionHeightMeters: number;
  dispersionIndex: 'poor' | 'moderate' | 'favorable';
  visibilityKm: number;
  windSpeedKmh: number;
  purifierCadr: number;
}

export const SmogChamberHud: React.FC<SmogChamberHudProps> = ({
  speed,
  onSpeedChange,
  inversionHeightMeters,
  dispersionIndex,
  visibilityKm,
  windSpeedKmh,
  purifierCadr,
}) => {
  return (
    <div
      aria-label="3D Smog Chamber atmospheric HUD"
      className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl border border-border/80 bg-slate-950/80 backdrop-blur-md text-slate-200 text-xs shadow-2xl pointer-events-auto select-none"
    >
      {/* Telemetry Physical Metrics */}
      <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
        <div>
          <span className="text-slate-400 block text-[9px] uppercase tracking-wider">
            Inversion Lid
          </span>
          <span className="font-bold text-amber-400">{inversionHeightMeters}m PBL</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[9px] uppercase tracking-wider">
            Optical Range
          </span>
          <span className="font-bold text-slate-100">{visibilityKm.toFixed(1)} km</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[9px] uppercase tracking-wider">
            Dispersion
          </span>
          <span
            className={`font-bold uppercase ${
              dispersionIndex === 'poor'
                ? 'text-red-400'
                : dispersionIndex === 'moderate'
                ? 'text-amber-400'
                : 'text-emerald-400'
            }`}
          >
            {dispersionIndex}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block text-[9px] uppercase tracking-wider">
            Wind Advection
          </span>
          <span className="font-bold text-slate-100">{windSpeedKmh} km/h</span>
        </div>
        {purifierCadr > 0 && (
          <div>
            <span className="text-slate-400 block text-[9px] uppercase tracking-wider">
              Indoor Sink
            </span>
            <span className="font-bold text-emerald-400">{purifierCadr} m³/h</span>
          </div>
        )}
      </div>

      {/* Speed Controls */}
      <div className="flex items-center gap-1.5 font-mono text-xs">
        <span className="text-slate-400 text-[10px] mr-1 hidden sm:inline">Speed:</span>
        {[0, 0.5, 1, 2].map((s) => {
          const isActive = speed === s;
          const label = s === 0 ? 'Pause' : `${s}x`;
          return (
            <button
              key={s}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSpeedChange(s)}
              className={`min-h-[36px] min-w-[36px] px-2 py-1 rounded font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                isActive
                  ? 'bg-emerald-600 text-white font-bold shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
