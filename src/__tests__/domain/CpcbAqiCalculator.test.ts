import { describe, expect, it } from 'vitest';
import { CpcbAqiCalculator } from '../../domain/air-quality/CpcbAqiCalculator';

describe('CpcbAqiCalculator', () => {
  describe('calculateSubIndex', () => {
    it('returns 0 for negative concentration', () => {
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', -10)).toBe(0);
    });

    it('calculates PM2.5 sub-index correctly across all breakpoints', () => {
      // Good: 0-30 -> 0-50
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 0)).toBe(0);
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 15)).toBe(25);
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 30)).toBe(50);

      // Satisfactory: 30-60 -> 50-100
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 45)).toBe(75);
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 60)).toBe(100);

      // Moderate: 60-90 -> 100-200
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 75)).toBe(150);
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 90)).toBe(200);

      // Poor: 90-120 -> 200-300
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 105)).toBe(250);
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 120)).toBe(300);

      // Very Poor: 120-250 -> 300-400
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 185)).toBe(350);
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 250)).toBe(400);

      // Severe: 250-380 -> 400-500
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 315)).toBe(450);
      expect(CpcbAqiCalculator.calculateSubIndex('pm25', 380)).toBe(500);
    });

    it('extrapolates PM2.5 linearly beyond 380 ug/m3 with Severe status', () => {
      // 380 -> 500. slope = 100 / 130 = 0.769
      // at 510: 500 + 130 * (100/130) = 600
      const subIndex = CpcbAqiCalculator.calculateSubIndex('pm25', 510);
      expect(subIndex).toBe(600);
    });

    it('calculates PM10 sub-index correctly', () => {
      expect(CpcbAqiCalculator.calculateSubIndex('pm10', 25)).toBe(25);
      expect(CpcbAqiCalculator.calculateSubIndex('pm10', 50)).toBe(50);
      expect(CpcbAqiCalculator.calculateSubIndex('pm10', 175)).toBe(150);
      expect(CpcbAqiCalculator.calculateSubIndex('pm10', 510)).toBe(500);
    });

    it('calculates CO sub-index correctly', () => {
      expect(CpcbAqiCalculator.calculateSubIndex('co', 0.5)).toBe(25);
      expect(CpcbAqiCalculator.calculateSubIndex('co', 1.0)).toBe(50);
      expect(CpcbAqiCalculator.calculateSubIndex('co', 6.0)).toBe(150);
    });

    it('calculates NO2 sub-index correctly', () => {
      expect(CpcbAqiCalculator.calculateSubIndex('no2', 20)).toBe(25);
      expect(CpcbAqiCalculator.calculateSubIndex('no2', 40)).toBe(50);
      expect(CpcbAqiCalculator.calculateSubIndex('no2', 130)).toBe(150);
    });

    it('calculates SO2, O3, NH3, and Pb correctly', () => {
      expect(CpcbAqiCalculator.calculateSubIndex('so2', 20)).toBe(25);
      expect(CpcbAqiCalculator.calculateSubIndex('o3', 25)).toBe(25);
      expect(CpcbAqiCalculator.calculateSubIndex('nh3', 100)).toBe(25);
      expect(CpcbAqiCalculator.calculateSubIndex('pb', 0.25)).toBe(25);
    });
  });

  describe('classifyAqi', () => {
    it('maps index numbers to CPCB categories', () => {
      expect(CpcbAqiCalculator.classifyAqi(45)).toBe('Good');
      expect(CpcbAqiCalculator.classifyAqi(75)).toBe('Satisfactory');
      expect(CpcbAqiCalculator.classifyAqi(150)).toBe('Moderate');
      expect(CpcbAqiCalculator.classifyAqi(250)).toBe('Poor');
      expect(CpcbAqiCalculator.classifyAqi(350)).toBe('Very Poor');
      expect(CpcbAqiCalculator.classifyAqi(450)).toBe('Severe');
      expect(CpcbAqiCalculator.classifyAqi(600)).toBe('Severe');
    });
  });

  describe('calculateCompositeAqi', () => {
    it('validates minimum 3 pollutants statutory constraint', () => {
      // Only 2 pollutants
      const result = CpcbAqiCalculator.calculateCompositeAqi({
        pm25: 150,
        pm10: 200,
      });
      expect(result.isValid).toBe(false);
      expect(result.validationMessage).toContain('requires at least 3 pollutants');
    });

    it('validates particulate requirement constraint', () => {
      // 3 pollutants, but NO PM2.5 or PM10
      const result = CpcbAqiCalculator.calculateCompositeAqi({
        no2: 80,
        so2: 40,
        co: 2.0,
      });
      expect(result.isValid).toBe(false);
      expect(result.validationMessage).toContain('at least one particulate pollutant');
    });

    it('computes valid composite AQI with prominent pollutant', () => {
      const result = CpcbAqiCalculator.calculateCompositeAqi({
        pm25: 185, // Sub-index: 350
        pm10: 150, // Sub-index: 133
        no2: 60,   // Sub-index: 75
        so2: 30,   // Sub-index: 38
      });

      expect(result.isValid).toBe(true);
      expect(result.aqi).toBe(350);
      expect(result.category).toBe('Very Poor');
      expect(result.prominentPollutant).toBe('pm25');
      expect(result.subIndices.pm25).toBe(350);
      expect(result.subIndices.no2).toBe(75);
    });

    it('handles Delhi severe winter smog scenario', () => {
      const result = CpcbAqiCalculator.calculateCompositeAqi({
        pm25: 420,
        pm10: 680,
        no2: 95,
        so2: 45,
        co: 3.5,
      });

      expect(result.isValid).toBe(true);
      expect(result.category).toBe('Severe');
      expect(result.aqi).toBeGreaterThan(450);
    });
  });
});
