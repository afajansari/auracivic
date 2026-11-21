import { describe, it, expect } from 'vitest';
import { DiurnalInversionModel } from '@/domain/air-quality/DiurnalInversionModel';

describe('InversionAltitudeGauge Atmospheric Metrics', () => {
  it('computes maximum inversion thermal strength (ΔT) at dawn (06:00 to 07:00)', () => {
    const pt6 = DiurnalInversionModel.calculateDiurnalPoint(6);
    expect(pt6.inversionStrengthDeltaC).toBeGreaterThanOrEqual(4.5);
    expect(pt6.mixingHeightMeters).toBeLessThanOrEqual(100);
  });

  it('asserts inversion thermal lid collapses to 0.0 °C during convective peak (13:00 to 15:00)', () => {
    const pt14 = DiurnalInversionModel.calculateDiurnalPoint(14);
    expect(pt14.inversionStrengthDeltaC).toBe(0);
    expect(pt14.mixingHeightMeters).toBeGreaterThan(1200);
  });

  it('calculates Ventilation Coefficient (Dispersion Index = H_mix * WindSpeed)', () => {
    const pt13 = DiurnalInversionModel.calculateDiurnalPoint(13);
    expect(pt13.dispersionIndex).toBeGreaterThan(3000); // Convective mixing > 3,000 m2/s

    const pt6 = DiurnalInversionModel.calculateDiurnalPoint(6);
    expect(pt6.dispersionIndex).toBeLessThan(200); // Severe nocturnal stagnation < 200 m2/s
  });

  it('asserts relative humidity peaks in early morning and reaches minimum in afternoon', () => {
    const pt6 = DiurnalInversionModel.calculateDiurnalPoint(6);
    const pt14 = DiurnalInversionModel.calculateDiurnalPoint(14);
    expect(pt6.relativeHumidityPct).toBeGreaterThan(80);
    expect(pt14.relativeHumidityPct).toBeLessThan(55);
  });
});
