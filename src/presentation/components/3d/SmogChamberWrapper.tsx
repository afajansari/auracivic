'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { SmogChamberSkeleton } from './SmogChamberSkeleton';
import { useRootStore } from '@/presentation/stores';

const DynamicSmogChamberCanvas = dynamic(
  () => import('./SmogChamberCanvas').then((mod) => mod.SmogChamberCanvas),
  {
    ssr: false,
    loading: () => <SmogChamberSkeleton />,
  }
);

export interface SmogChamberWrapperProps {
  className?: string;
}

export const SmogChamberWrapper: React.FC<SmogChamberWrapperProps> = ({ className = '' }) => {
  const inversionHeightMeters = useRootStore((s) => s.inversionHeightMeters);
  const opticalVisibility = useRootStore((s) => s.opticalVisibility);
  const purifierCadrM3H = useRootStore((s) => s.purifierCadrM3H);

  return (
    <section
      aria-label="3D WebGL Atmospheric Smog Chamber Simulation"
      className={`w-full ${className}`}
    >
      <DynamicSmogChamberCanvas
        inversionHeightMeters={inversionHeightMeters}
        windSpeedKmh={7.2}
        windDirectionDegrees={315}
        purifierCadrM3H={purifierCadrM3H}
        visibilityKm={opticalVisibility?.visibilityKm ?? 1.5}
        temperatureC={11.5}
      />
    </section>
  );
};

export default SmogChamberWrapper;
