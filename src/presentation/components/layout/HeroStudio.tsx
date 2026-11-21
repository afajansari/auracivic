'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const SmogChamberCanvas = dynamic(
  () => import('@/presentation/components/3d/SmogChamberCanvas').then((m) => m.SmogChamberCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full aspect-video min-h-[380px] rounded-2xl border border-border bg-card/60 flex items-center justify-center animate-pulse">
        <span className="text-xs font-mono text-muted-foreground">Initializing 3D Smog Chamber WebGL Context...</span>
      </div>
    ),
  }
);

const StationGeospatialMap = dynamic(
  () => import('@/presentation/components/map/StationGeospatialMap').then((m) => m.StationGeospatialMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full aspect-square max-h-[720px] rounded-2xl border border-border bg-card/60 flex items-center justify-center animate-pulse">
        <span className="text-xs font-mono text-muted-foreground">Rendering Survey of India 72-Vertex NCR Geospatial Map...</span>
      </div>
    ),
  }
);

export const HeroStudio: React.FC = () => {
  return (
    <section aria-label="Interactive Hero Environmental Studio" className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-base font-bold text-foreground">3D Physical Atmospheric Boundary Layer Chamber</h2>
            <p className="text-xs text-muted-foreground">InstancedMesh urban canopy with delta-time aerosol physics & thermal inversion clamp.</p>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
            WebGL 60 FPS
          </span>
        </div>
        <div className="rounded-2xl border border-border bg-card/80 overflow-hidden shadow-lg">
          <SmogChamberCanvas />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-base font-bold text-foreground">Survey of India 72-Vertex Delhi NCR Airshed Map</h2>
            <p className="text-xs text-muted-foreground">17 canonical CPCB stations, live telemetry pins & transboundary crop fire plume.</p>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
            Mercator Projected
          </span>
        </div>
        <div className="rounded-2xl border border-border bg-card/80 overflow-hidden shadow-lg p-2 sm:p-4">
          <StationGeospatialMap />
        </div>
      </div>
    </section>
  );
};
