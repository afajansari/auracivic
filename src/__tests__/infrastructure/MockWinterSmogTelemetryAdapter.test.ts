import { describe, expect, it } from 'vitest';
import { MockWinterSmogTelemetryAdapter } from '../../infrastructure/telemetry/MockWinterSmogTelemetryAdapter';
import { StationRegistry } from '../../infrastructure/telemetry/StationRegistry';

describe('MockWinterSmogTelemetryAdapter', () => {
  const adapter = new MockWinterSmogTelemetryAdapter();

  it('generates telemetry for all 17 canonical stations', async () => {
    const readings = await adapter.getAllStationsCurrentTelemetry(10);
    expect(readings).toHaveLength(17);
    for (const r of readings) {
      expect(r.source).toBe('mock_fallback');
      expect(r.aqi).toBeGreaterThan(0);
      expect(r.pollutants.pm25).toBeGreaterThan(0);
      expect(r.pollutants.pm10).toBeGreaterThan(r.pollutants.pm25);
      expect(r.pollutants.no2).toBeGreaterThan(0);
      expect(r.pollutants.so2).toBeGreaterThan(0);
      expect(r.pollutants.co).toBeGreaterThan(0);
      expect(r.pollutants.o3).toBeGreaterThan(0);
      expect(r.pollutants.nh3).toBeGreaterThan(0);
      expect(r.pollutants.pb).toBeGreaterThan(0);
    }
  });

  it('models diurnal inversion peak (08:00) vs convective aeration trough (13:00)', async () => {
    const anandVihar = StationRegistry.getStationById('DL-DPCC-001')!;
    const morning = adapter.computeReadingForHour(anandVihar, 8);
    const afternoon = adapter.computeReadingForHour(anandVihar, 13);

    // Morning peak (08:00) has low mixing height and high PM2.5
    expect(morning.mixingHeightMeters).toBe(80);
    expect(morning.pollutants.pm25).toBeGreaterThan(500);
    expect(morning.aqi).toBeGreaterThanOrEqual(500);

    // Afternoon trough (13:00) has expanded mixing height and reduced PM2.5
    expect(afternoon.mixingHeightMeters).toBeGreaterThanOrEqual(1200);
    expect(afternoon.pollutants.pm25).toBeLessThan(morning.pollutants.pm25);
    expect(morning.pollutants.pm25).toBeGreaterThan(afternoon.pollutants.pm25 * 1.5);
  });

  it('models photochemical ozone generation during midday solar hours', async () => {
    const station = StationRegistry.getStationById('DL-DPCC-003')!;
    const noon = adapter.computeReadingForHour(station, 13);
    const night = adapter.computeReadingForHour(station, 2);

    expect(noon.pollutants.o3).toBeGreaterThan(night.pollutants.o3 * 3);
  });

  it('generates 24-hour diurnal profile with activity windows', async () => {
    const profile = await adapter.getStationDiurnalProfile('DL-DPCC-001');
    expect(profile.hourlyReadings).toHaveLength(24);
    expect(profile.optimalWindow).toBeDefined();
    expect(profile.hazardousWindow).toBeDefined();
    expect(profile.optimalWindow.startHour).toBe(12);
  });
});
