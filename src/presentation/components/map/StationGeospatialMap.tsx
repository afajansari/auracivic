'use client';

import React, { useState, useMemo } from 'react';
import {
  CaaqmsStation,
  StationRegistry,
} from '@/infrastructure/telemetry/StationRegistry';
import {
  generateContourSvgPath,
  generateRiverSvgPath,
} from './DelhiBoundaryContour';
import { SatelliteAodPlumeOverlay } from './SatelliteAodPlumeOverlay';
import { StationPin } from './StationPin';
import { StationPopoverCard } from './StationPopoverCard';
import { RegionalFilterBar, RegionalFilterCategory } from './RegionalFilterBar';
import { MapLegend } from './MapLegend';
import { useRootStore } from '@/presentation/stores';

export interface StationGeospatialMapProps {
  onStationSelect?: (stationId: string) => void;
  className?: string;
}

export function isStationInRegionalFilter(
  station: CaaqmsStation,
  filter: RegionalFilterCategory
): boolean {
  if (filter === 'All NCR') return true;
  if (filter === 'North Delhi') return station.zone === 'North' || station.zone === 'North-West';
  if (filter === 'South Delhi') return station.zone === 'South' || station.zone === 'South-West';
  if (filter === 'East Delhi') return station.zone === 'East';
  if (filter === 'West Delhi') return station.zone === 'West';
  if (filter === 'Central Delhi') return station.zone === 'Central';
  if (filter === 'Industrial Corridors') return station.isPollutionHotspot;
  return true;
}

export const StationGeospatialMap: React.FC<StationGeospatialMapProps> = ({
  onStationSelect,
  className = '',
}) => {
  const [activeFilter, setActiveFilter] = useState<RegionalFilterCategory>('All NCR');
  const [hoveredStation, setHoveredStation] = useState<CaaqmsStation | null>(null);
  const [showAodPlume, setShowAodPlume] = useState<boolean>(true);

  const activeStationId = useRootStore((s) => s.activeStationId);
  const setActiveStation = useRootStore((s) => s.setActiveStation);

  const stations = useMemo(() => StationRegistry.getAllStations(), []);
  const contourPath = useMemo(() => generateContourSvgPath(), []);
  const riverPath = useMemo(() => generateRiverSvgPath(), []);

  const handleSelectStation = (id: string) => {
    setActiveStation(id);
    onStationSelect?.(id);
  };

  return (
    <div className={`flex flex-col gap-3 w-full ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <RegionalFilterBar activeFilter={activeFilter} onFilterChange={setActiveFilter} />
        <button
          type="button"
          role="switch"
          aria-checked={showAodPlume}
          onClick={() => setShowAodPlume((prev) => !prev)}
          className="min-h-[44px] px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-card/70 hover:bg-card text-muted-foreground transition-all duration-150 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span
            className={`w-2.5 h-2.5 rounded-full ${showAodPlume ? 'bg-amber-500' : 'bg-muted'}`}
          />
          <span>Satellite Smoke Plume</span>
        </button>
      </div>

      <div className="relative w-full aspect-square max-h-[720px] rounded-2xl border border-border bg-card/50 overflow-hidden shadow-xl">
        <svg
          viewBox="0 0 800 800"
          className="w-full h-full select-none"
          role="region"
          aria-label="Survey of India Delhi NCR Geospatial Station Map"
        >
          {/* Background grid markings */}
          <defs>
            <pattern id="geo-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-border/40" />
            </pattern>
          </defs>
          <rect width="800" height="800" fill="url(#geo-grid)" />

          {/* 72-Vertex Survey of India NCR Contour Boundary */}
          <path
            d={contourPath}
            fill="currentColor"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinejoin="round"
            className="text-emerald-950/20 dark:text-emerald-950/40"
          />

          {/* Yamuna River Landmark Flow Path */}
          <path
            d={riverPath}
            fill="none"
            stroke="#06b6d4"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-75"
          />

          {/* Satellite AOD Transboundary Smoke Plume */}
          <SatelliteAodPlumeOverlay visible={showAodPlume} />

          {/* 17 Canonical CPCB CAAQMS Stations */}
          <g className="cpcb-stations-layer">
            {stations.map((st) => (
              <StationPin
                key={st.stationId}
                station={st}
                isActive={st.stationId === activeStationId}
                isHovered={hoveredStation?.stationId === st.stationId}
                isDimmed={!isStationInRegionalFilter(st, activeFilter)}
                onSelect={handleSelectStation}
                onHover={setHoveredStation}
              />
            ))}
          </g>

          {/* Hover / Focus Station Micro-card Popover */}
          {hoveredStation && <StationPopoverCard station={hoveredStation} />}
        </svg>
      </div>

      <MapLegend />
    </div>
  );
};
