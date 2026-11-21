import React from 'react';
import { CaaqmsStation } from '@/infrastructure/telemetry/StationRegistry';
import { projectGeoToSvg } from './DelhiBoundaryContour';

export interface StationPinProps {
  station: CaaqmsStation;
  isActive: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  onSelect: (stationId: string) => void;
  onHover: (station: CaaqmsStation | null) => void;
}

export function getCpcbColorByAqi(aqi: number): string {
  if (aqi <= 50) return '#00b050';       // Good
  if (aqi <= 100) return '#70ad47';      // Satisfactory
  if (aqi <= 200) return '#eab308';      // Moderate
  if (aqi <= 300) return '#ea580c';      // Poor
  if (aqi <= 400) return '#dc2626';      // Very Poor
  return '#991b1b';                      // Severe
}

export const StationPin: React.FC<StationPinProps> = ({
  station,
  isActive,
  isHovered,
  isDimmed,
  onSelect,
  onHover,
}) => {
  const { x, y } = projectGeoToSvg({
    lat: station.coordinates.latitude,
    lon: station.coordinates.longitude,
  });

  const color = getCpcbColorByAqi(station.typicalWinterAqi);
  const pinRadius = isActive ? 12 : isHovered ? 10 : 7;

  const handleKeyDown = (e: React.KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(station.stationId);
    }
  };

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${station.stationName} CAAQMS Station, AQI ${station.typicalWinterAqi}, Zone ${station.zone}`}
      aria-pressed={isActive}
      className={`station-pin transition-all duration-150 cursor-pointer outline-none ${
        isDimmed ? 'opacity-30' : 'opacity-100'
      } focus-visible:ring-2 focus-visible:ring-emerald-400`}
      onClick={() => onSelect(station.stationId)}
      onMouseEnter={() => onHover(station)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(station)}
      onBlur={() => onHover(null)}
      onKeyDown={handleKeyDown}
      transform={`translate(${x}, ${y})`}
    >
      {/* 2px focus-visible offset ring */}
      <circle
        r={pinRadius + 6}
        fill="none"
        stroke={isActive ? '#10b981' : 'transparent'}
        strokeWidth={2}
        className="transition-all duration-150"
      />

      {/* Hotspot indicator pulse */}
      {station.isPollutionHotspot && (
        <circle
          r={pinRadius + 4}
          fill={color}
          opacity={0.35}
          className="animate-ping"
          style={{ transformOrigin: 'center' }}
        />
      )}

      {/* Station circular badge */}
      <circle
        r={pinRadius}
        fill={color}
        stroke="#ffffff"
        strokeWidth={isActive ? 3 : 2}
        filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.5))"
      />

      {/* Station text label */}
      <text
        y={pinRadius + 14}
        textAnchor="middle"
        className={`select-none pointer-events-none text-[10px] font-sans font-semibold tracking-tight ${
          isActive ? 'fill-emerald-400 font-bold text-[11px]' : 'fill-slate-200'
        }`}
        stroke="#030712"
        strokeWidth={2}
        paintOrder="stroke fill"
      >
        {station.stationName}
      </text>
    </g>
  );
};
