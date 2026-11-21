import { describe, expect, it } from 'vitest';
import { WhoAqiComparisonCalculator } from '../../domain/air-quality/WhoAqiComparisonCalculator';

describe('WhoAqiComparisonCalculator', () => {
  describe('compareSinglePollutant', () => {
    it('returns null for negative or invalid concentration', () => {
      expect(WhoAqiComparisonCalculator.compareSinglePollutant('pm25', -5)).toBeNull();
      expect(WhoAqiComparisonCalculator.compareSinglePollutant('pm25', NaN)).toBeNull();
    });

    it('returns minimal severity when concentration is below WHO limit', () => {
      const result = WhoAqiComparisonCalculator.compareSinglePollutant('pm25', 12);
      expect(result).not.toBeNull();
      expect(result?.exceedanceRatio).toBe(0.8);
      expect(result?.exceedancePercentage).toBe(0);
      expect(result?.healthRiskSeverity).toBe('minimal');
    });

    it('calculates Anand Vihar severe PM2.5 exceedance ratio (375 ug/m3)', () => {
      const result = WhoAqiComparisonCalculator.compareSinglePollutant('pm25', 375);
      expect(result).not.toBeNull();
      expect(result?.whoLimit).toBe(15);
      expect(result?.exceedanceRatio).toBe(25); // 375 / 15 = 25.0x
      expect(result?.exceedancePercentage).toBe(2400); // ((375 - 15) / 15) * 100 = 2400%
      expect(result?.healthRiskSeverity).toBe('catastrophic');
    });

    it('classifies intermediate exceedance ratios correctly', () => {
      // 30 ug/m3 -> 2.0x -> moderate
      expect(WhoAqiComparisonCalculator.classifySeverity(2.0)).toBe('moderate');
      // 75 ug/m3 -> 5.0x -> high
      expect(WhoAqiComparisonCalculator.classifySeverity(5.0)).toBe('high');
      // 150 ug/m3 -> 10.0x -> hazardous
      expect(WhoAqiComparisonCalculator.classifySeverity(10.0)).toBe('hazardous');
      // 300 ug/m3 -> 20.0x -> catastrophic
      expect(WhoAqiComparisonCalculator.classifySeverity(20.0)).toBe('catastrophic');
    });
  });

  describe('compareAllReadings', () => {
    it('sorts pollutants by exceedance ratio descending', () => {
      const results = WhoAqiComparisonCalculator.compareAllReadings({
        pm25: 150, // 150 / 15 = 10.0x
        pm10: 90,  // 90 / 45 = 2.0x
        no2: 100,  // 100 / 25 = 4.0x
      });

      expect(results).toHaveLength(3);
      expect(results[0].pollutant).toBe('pm25');
      expect(results[0].exceedanceRatio).toBe(10);
      expect(results[1].pollutant).toBe('no2');
      expect(results[1].exceedanceRatio).toBe(4);
      expect(results[2].pollutant).toBe('pm10');
      expect(results[2].exceedanceRatio).toBe(2);
    });
  });

  describe('getPm25ExceedanceSummary', () => {
    it('generates informative narrative summary', () => {
      const safeSummary = WhoAqiComparisonCalculator.getPm25ExceedanceSummary(12);
      expect(safeSummary).toContain('within the WHO 2021 daily health threshold');

      const toxicSummary = WhoAqiComparisonCalculator.getPm25ExceedanceSummary(300);
      expect(toxicSummary).toContain('20x the WHO 2021 safe daily limit');
      expect(toxicSummary).toContain('CATASTROPHIC');
    });
  });
});
