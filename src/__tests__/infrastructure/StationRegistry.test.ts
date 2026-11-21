import { describe, expect, it } from 'vitest';
import { StationRegistry } from '../../infrastructure/telemetry/StationRegistry';

describe('StationRegistry', () => {
  it('contains exactly 17 canonical Delhi NCR CAAQMS stations', () => {
    const stations = StationRegistry.getAllStations();
    expect(stations).toHaveLength(17);
    expect(StationRegistry.getTotalStationCount()).toBe(17);
  });

  it('contains valid geospatial coordinates and winter baselines for every station', () => {
    const stations = StationRegistry.getAllStations();
    stations.forEach((station) => {
      expect(station.stationId).toMatch(/^DL-(DPCC|CPCB|IMD)-\d{3}$/);
      expect(station.stationName.length).toBeGreaterThan(0);
      expect(station.coordinates.latitude).toBeGreaterThan(28.0);
      expect(station.coordinates.latitude).toBeLessThan(29.0);
      expect(station.coordinates.longitude).toBeGreaterThan(76.5);
      expect(station.coordinates.longitude).toBeLessThan(77.5);
      expect(station.winterBaselinePm25).toBeGreaterThan(200);
      expect(station.winterBaselinePm10).toBeGreaterThan(300);
      expect(station.typicalWinterAqi).toBeGreaterThan(250);
    });
  });

  it('retrieves Anand Vihar by station ID with correct hotspot source details', () => {
    const anandVihar = StationRegistry.getStationById('DL-DPCC-001');
    expect(anandVihar).toBeDefined();
    expect(anandVihar?.stationName).toBe('Anand Vihar');
    expect(anandVihar?.zone).toBe('East');
    expect(anandVihar?.isPollutionHotspot).toBe(true);
    expect(anandVihar?.hotspotDominantSource).toContain('ISBT');
    expect(anandVihar?.winterBaselinePm25).toBe(420);
  });

  it('correctly filters pollution hotspot stations', () => {
    const hotspots = StationRegistry.getHotspotStations();
    expect(hotspots.length).toBeGreaterThanOrEqual(8);
    const hotspotNames = hotspots.map((s) => s.stationName);
    expect(hotspotNames).toContain('Anand Vihar');
    expect(hotspotNames).toContain('Bawana');
    expect(hotspotNames).toContain('Narela');
    expect(hotspotNames).toContain('Mundka');
    expect(hotspotNames).toContain('Wazirpur');
    expect(hotspotNames).toContain('Jahangirpuri');
  });

  it('correctly groups stations by geographic zone', () => {
    const centralStations = StationRegistry.getStationsByZone('Central');
    const centralNames = centralStations.map((s) => s.stationName);
    expect(centralNames).toContain('ITO');
    expect(centralNames).toContain('Lodhi Road');
    expect(centralNames).toContain('Mandir Marg');

    const southWestStations = StationRegistry.getStationsByZone('South-West');
    expect(southWestStations).toHaveLength(1);
    expect(southWestStations[0].stationName).toBe('IGI Airport (T3)');
  });
});
