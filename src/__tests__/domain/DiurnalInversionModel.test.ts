import { describe, expect, it } from 'vitest';
import { DiurnalInversionModel } from '../../domain/air-quality/DiurnalInversionModel';

describe('DiurnalInversionModel', () => {
  describe('calculateMixingHeight', () => {
    it('returns minimum 80m boundary layer height overnight', () => {
      expect(DiurnalInversionModel.calculateMixingHeight(2)).toBe(80);
      expect(DiurnalInversionModel.calculateMixingHeight(5)).toBe(80);
      expect(DiurnalInversionModel.calculateMixingHeight(22)).toBe(80);
    });

    it('expands to over 1000m during peak afternoon convection', () => {
      const h13 = DiurnalInversionModel.calculateMixingHeight(13); // 13:00 (peak solar heating)
      expect(h13).toBeGreaterThan(1200);
      expect(h13).toBeLessThanOrEqual(1400);
    });
  });

  describe('calculateTrafficIntensity', () => {
    it('peaks during morning and evening rush hours', () => {
      const rushMorning = DiurnalInversionModel.calculateTrafficIntensity(8.5);
      const rushEvening = DiurnalInversionModel.calculateTrafficIntensity(19.5);
      const nightCalm = DiurnalInversionModel.calculateTrafficIntensity(3);

      expect(rushMorning).toBeGreaterThan(0.9);
      expect(rushEvening).toBeGreaterThan(0.8);
      expect(nightCalm).toBeLessThan(0.1);
    });
  });

  describe('calculateDiurnalPoint', () => {
    it('flags 06:00 as hazardous morning inversion', () => {
      const point06 = DiurnalInversionModel.calculateDiurnalPoint(6);
      expect(point06.recommendedOutdoorActivity).toBe('hazardous');
      expect(point06.mixingHeightMeters).toBe(80);
      expect(point06.inversionStrengthDeltaC).toBeGreaterThan(4.0);
      expect(point06.relativeHumidityPct).toBeGreaterThan(80);
    });

    it('flags 13:00 as optimal convective aeration window', () => {
      const point13 = DiurnalInversionModel.calculateDiurnalPoint(13);
      expect(point13.recommendedOutdoorActivity).toBe('optimal');
      expect(point13.mixingHeightMeters).toBeGreaterThan(1000);
      expect(point13.dispersionIndex).toBeGreaterThan(3000); // High ventilation coefficient
    });
  });

  describe('generate24HourProfile', () => {
    it('produces 24 hourly data points with continuous parameters', () => {
      const profile = DiurnalInversionModel.generate24HourProfile();
      expect(profile).toHaveLength(24);
      profile.forEach((pt, idx) => {
        expect(pt.hour).toBe(idx);
        expect(pt.mixingHeightMeters).toBeGreaterThanOrEqual(80);
        expect(pt.temperatureC).toBeGreaterThan(0);
        expect(pt.relativeHumidityPct).toBeGreaterThan(0);
      });
    });
  });

  describe('window helpers', () => {
    it('returns statutory time windows for civic planning', () => {
      const optimal = DiurnalInversionModel.getOptimalOutdoorWindow();
      expect(optimal.startHour).toBe(12);
      expect(optimal.endHour).toBe(15);

      const danger = DiurnalInversionModel.getHazardousMorningWindow();
      expect(danger.startHour).toBe(5);
      expect(danger.endHour).toBe(9);
    });
  });
});
