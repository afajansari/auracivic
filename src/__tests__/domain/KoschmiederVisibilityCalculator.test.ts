import { describe, expect, it } from 'vitest';
import { KoschmiederVisibilityCalculator } from '../../domain/air-quality/KoschmiederVisibilityCalculator';

describe('KoschmiederVisibilityCalculator', () => {
  describe('calculateHygroscopicFactor', () => {
    it('returns 1.0 for RH <= 50%', () => {
      expect(KoschmiederVisibilityCalculator.calculateHygroscopicFactor(30)).toBe(1.0);
      expect(KoschmiederVisibilityCalculator.calculateHygroscopicFactor(50)).toBe(1.0);
    });

    it('calculates linear growth between 50% and 80%', () => {
      // at 65%: 1.0 + 0.15 * (15 / 30) = 1.075
      const fRh = KoschmiederVisibilityCalculator.calculateHygroscopicFactor(65);
      expect(fRh).toBeCloseTo(1.075, 3);
    });

    it('calculates accelerated swelling above 80% RH', () => {
      const fRh90 = KoschmiederVisibilityCalculator.calculateHygroscopicFactor(90);
      expect(fRh90).toBeGreaterThan(1.5);

      const fRh99 = KoschmiederVisibilityCalculator.calculateHygroscopicFactor(99);
      expect(fRh99).toBe(3.2);
    });
  });

  describe('classifyAviationCategory', () => {
    it('classifies CAT-III when visibility is below 200m', () => {
      expect(KoschmiederVisibilityCalculator.classifyAviationCategory(150)).toBe('CAT-III');
    });

    it('classifies CAT-II when visibility is between 200m and 549m', () => {
      expect(KoschmiederVisibilityCalculator.classifyAviationCategory(350)).toBe('CAT-II');
    });

    it('classifies CAT-I when visibility is between 550m and 799m', () => {
      expect(KoschmiederVisibilityCalculator.classifyAviationCategory(650)).toBe('CAT-I');
    });

    it('classifies Normal when visibility is 800m or greater', () => {
      expect(KoschmiederVisibilityCalculator.classifyAviationCategory(1200)).toBe('Normal');
    });
  });

  describe('calculateVisibility', () => {
    it('clamps clean summer day visibility to 25 km max', () => {
      const result = KoschmiederVisibilityCalculator.calculateVisibility({
        pm25UgM3: 15,
        pm10UgM3: 30,
        no2UgM3: 15,
        relativeHumidityPct: 40,
      });

      expect(result.visibilityKm).toBe(25.0);
      expect(result.visibilityMeters).toBe(25000);
      expect(result.aviationCategory).toBe('Normal');
      expect(result.rayleighScatteringCoeff).toBe(0.011);
    });

    it('calculates reduced visibility during severe winter morning smog', () => {
      const result = KoschmiederVisibilityCalculator.calculateVisibility({
        pm25UgM3: 420,
        pm10UgM3: 680,
        no2UgM3: 95,
        relativeHumidityPct: 92,
      });

      expect(result.extinctionCoefficientKmInv).toBeGreaterThan(3.5);
      expect(result.visibilityKm).toBeLessThan(1.2);
      expect(result.visibilityMeters).toBeLessThan(1200);
      expect(result.hygroscopicFactor).toBeGreaterThan(2.0);
    });

    it('triggers dense fog CAT-III advisory during extreme humidity smog', () => {
      const result = KoschmiederVisibilityCalculator.calculateVisibility({
        pm25UgM3: 550,
        pm10UgM3: 850,
        no2UgM3: 120,
        relativeHumidityPct: 99,
      });

      expect(result.visibilityMeters).toBeLessThan(550);
      expect(['CAT-II', 'CAT-III']).toContain(result.aviationCategory);
    });
  });
});
