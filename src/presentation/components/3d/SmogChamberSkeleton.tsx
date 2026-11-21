import React from 'react';

export const SmogChamberSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-label="Loading 3D WebGL Smog Chamber"
      aria-busy="true"
      className="relative w-full aspect-video min-h-[380px] max-h-[640px] rounded-2xl border border-border bg-slate-950/80 overflow-hidden flex flex-col items-center justify-center p-6 animate-pulse"
    >
      <div className="w-12 h-12 rounded-full border-2 border-emerald-500/40 border-t-emerald-400 animate-spin mb-4" />
      <span className="font-mono text-xs uppercase tracking-widest text-emerald-400 font-semibold mb-1">
        Initializing WebGL Atmospheric Chamber
      </span>
      <span className="text-[11px] text-muted-foreground font-sans text-center max-w-sm">
        Baking 120-block urban canopy matrices and 10,000 particulate dispersion vectors...
      </span>

      {/* Decorative wireframe grid skeleton */}
      <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
    </div>
  );
};
