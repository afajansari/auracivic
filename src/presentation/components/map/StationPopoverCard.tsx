import React from 'react';
import { CaaqmsStation } from '@/infrastructure/telemetry/StationRegistry';
import { projectGeoToSvg } from './DelhiBoundaryContour';
import { KoschmiederVisibilityCalculator } from '@/domain/air-quality/KoschmiederVisibilityCalculator';

export interface StationPopoverCardProps {
  station: CaaqmsStation;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
}

export const StationPopoverCard: React.FC<StationPopoverCardProps> = ({
  station,
  viewBoxWidth = 800,
  viewBoxHeight = 800,
}) => {
  const { x, y } = projectGeoToSvg(
    { lat: station.coordinates.latitude, lon: station.coordinates.longitude },
    viewBoxWidth,
    viewBoxHeight
  );

  const visibility = KoschmiederVisibilityCalculator.calculateVisibility({
    pm25UgM3: station.winterBaselinePm25,
    pm10UgM3: station.winterBaselinePm10,
    relativeHumidityPct: 75,
  });

  // Keep popover inside SVG bounds
  const cardX = x > 500 ? x - 230 : x + 20;
  const cardY = y > 500 ? y - 160 : y + 10;

  return (
    <foreignObject
      x={cardX}
      y={cardY}
      width={220}
      height={180}
      className="pointer-events-none z-50 overflow-visible"
    >
      <div
        role="tooltip"
        className="rounded-lg border border-border bg-card/95 p-3 text-card-foreground shadow-2xl backdrop-blur-md transition-all duration-150 animate-in fade-in"
      >
        <div className="flex items-center justify-between border-b border-border pb-1.5 mb-1.5">
          <span className="font-sans font-bold text-xs truncate max-w-[130px]">
            {station.stationName}
          </span>
          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
            {station.zone}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px] mb-2 font-mono">
          <div>
            <span className="text-muted-foreground block text-[9px] uppercase">PM2.5</span>
            <span className="font-bold text-foreground">{station.winterBaselinePm25} µg/m³</span>
          </div>
          <div>
            <span className="text-muted-foreground block text-[9px] uppercase">PM10</span>
            <span className="font-bold text-foreground">{station.winterBaselinePm10} µg/m³</span>
          </div>
          <div>
            <span className="text-muted-foreground block text-[9px] uppercase">CPCB AQI</span>
            <span className="font-bold text-red-500">{station.typicalWinterAqi} (Severe)</span>
          </div>
          <div>
            <span className="text-muted-foreground block text-[9px] uppercase">Visibility</span>
            <span className="font-bold text-foreground">
              {visibility.visibilityKm.toFixed(1)} km
            </span>
          </div>
        </div>

        {station.isPollutionHotspot && (
          <div className="border-t border-border pt-1">
            <span className="text-[9px] font-semibold text-amber-500 uppercase block tracking-wider">
              Hotspot Origin
            </span>
            <p className="text-[10px] text-muted-foreground line-clamp-2 leading-tight">
              {station.hotspotDominantSource}
            </p>
          </div>
        )}
      </div>
    </foreignObject>
  );
};
