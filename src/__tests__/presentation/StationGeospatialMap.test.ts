import { describe, it, expect } from 'vitest';
import { StationRegistry } from '@/infrastructure/telemetry/StationRegistry';
import {
  isStationInRegionalFilter,
} from '@/presentation/components/map/StationGeospatialMap';
import { getCpcbColorByAqi } from '@/presentation/components/map/StationPin';
import { projectGeoToSvg } from '@/presentation/components/map/DelhiBoundaryContour';

describe('StationGeospatialMap — Station Filtering & Presentation Math', () => {
  const allStations = StationRegistry.getAllStations();

  it('contains all 17 canonical CAAQMS stations', () => {
    expect(allStations).toHaveLength(17);
  });

  it('projects all 17 stations strictly inside SVG viewBox (800x800)', () => {
    for (const station of allStations) {
      const { x, y } = projectGeoToSvg({
        lat: station.coordinates.latitude,
        lon: station.coordinates.longitude,
      });

      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(800);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(800);
    }
  });

  it('correctly maps CPCB NAQI severity bands to statutory hex colors', () => {
    expect(getCpcbColorByAqi(35)).toBe('#00b050');     // Good
    expect(getCpcbColorByAqi(85)).toBe('#70ad47');     // Satisfactory
    expect(getCpcbColorByAqi(150)).toBe('#eab308');    // Moderate
    expect(getCpcbColorByAqi(260)).toBe('#ea580c');    // Poor
    expect(getCpcbColorByAqi(350)).toBe('#dc2626');    // Very Poor
    expect(getCpcbColorByAqi(450)).toBe('#991b1b');    // Severe
    expect(getCpcbColorByAqi(550)).toBe('#991b1b');    // Beyond Index 500
  });

  describe('Regional Filter Chips', () => {
    it('matches all 17 stations under "All NCR"', () => {
      const filtered = allStations.filter((s) => isStationInRegionalFilter(s, 'All NCR'));
      expect(filtered).toHaveLength(17);
    });

    it('filters North Delhi & North-West stations correctly', () => {
      const north = allStations.filter((s) => isStationInRegionalFilter(s, 'North Delhi'));
      expect(north.length).toBeGreaterThanOrEqual(4);
      north.forEach((s) => {
        expect(['North', 'North-West']).toContain(s.zone);
      });
    });

    it('filters South Delhi & South-West stations correctly', () => {
      const south = allStations.filter((s) => isStationInRegionalFilter(s, 'South Delhi'));
      expect(south.length).toBeGreaterThanOrEqual(3);
      south.forEach((s) => {
        expect(['South', 'South-West']).toContain(s.zone);
      });
    });

    it('filters East Delhi stations correctly', () => {
      const east = allStations.filter((s) => isStationInRegionalFilter(s, 'East Delhi'));
      expect(east.map((s) => s.stationName)).toContain('Anand Vihar');
      east.forEach((s) => expect(s.zone).toBe('East'));
    });

    it('filters West Delhi stations correctly', () => {
      const west = allStations.filter((s) => isStationInRegionalFilter(s, 'West Delhi'));
      expect(west.map((s) => s.stationName)).toContain('Punjabi Bagh');
      west.forEach((s) => expect(s.zone).toBe('West'));
    });

    it('filters Central Delhi stations correctly', () => {
      const central = allStations.filter((s) => isStationInRegionalFilter(s, 'Central Delhi'));
      expect(central.map((s) => s.stationName)).toContain('Lodhi Road');
      central.forEach((s) => expect(s.zone).toBe('Central'));
    });

    it('filters Industrial Corridors by hotspot status', () => {
      const industrial = allStations.filter((s) =>
        isStationInRegionalFilter(s, 'Industrial Corridors')
      );
      expect(industrial.length).toBeGreaterThanOrEqual(7);
      industrial.forEach((s) => {
        expect(s.isPollutionHotspot).toBe(true);
      });
    });
  });
});
