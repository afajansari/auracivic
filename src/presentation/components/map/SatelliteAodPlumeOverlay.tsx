import React, { useId } from 'react';

export interface SatelliteAodPlumeOverlayProps {
  visible?: boolean;
  opacity?: number;
  flowAnimation?: boolean;
}

/**
 * Satellite Aerosol Optical Depth (AOD) transboundary plume overlay
 * Visualizes biomass smoke drift from North-West to South-East across Delhi airshed.
 */
export const SatelliteAodPlumeOverlay: React.FC<SatelliteAodPlumeOverlayProps> = ({
  visible = true,
  opacity = 0.45,
  flowAnimation = true,
}) => {
  const filterId = useId();
  const gradientId = useId();

  if (!visible) return null;

  return (
    <g className="satellite-aod-plume" aria-hidden="true" style={{ opacity }}>
      <defs>
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="38" result="heavyBlur" />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0.85
                    0 1 0 0 0.45
                    0 0 1 0 0.15
                    0 0 0 1 0"
          />
        </filter>

        <linearGradient
          id={gradientId}
          x1="15%"
          y1="10%"
          x2="85%"
          y2="85%"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#78350f" stopOpacity="0.85" />
          <stop offset="35%" stopColor="#9a3412" stopOpacity="0.65" />
          <stop offset="70%" stopColor="#c2410c" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ea580c" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {/* Main northwest-southeast atmospheric drift plume */}
      <path
        d="M 120 80 Q 320 220 540 460 T 740 680 Q 640 760 480 620 T 180 340 Z"
        fill={`url(#${gradientId})`}
        filter={`url(#${filterId})`}
        className={flowAnimation ? 'animate-pulse' : undefined}
        style={{ animationDuration: '6s' }}
      />

      {/* Secondary localized biomass burning cluster in Northwest Delhi (Narela / Bawana) */}
      <ellipse
        cx="280"
        cy="160"
        rx="140"
        ry="90"
        fill="#7f1d1d"
        opacity="0.55"
        filter={`url(#${filterId})`}
      />

      {/* Tertiary urban congestion convergence hotspot (East / Anand Vihar) */}
      <ellipse
        cx="680"
        cy="420"
        rx="110"
        ry="80"
        fill="#991b1b"
        opacity="0.5"
        filter={`url(#${filterId})`}
      />
    </g>
  );
};
