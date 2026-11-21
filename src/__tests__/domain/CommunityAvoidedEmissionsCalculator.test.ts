import { describe, expect, it } from 'vitest';
import { CommunityAvoidedEmissionsCalculator } from '../../domain/routines/CommunityAvoidedEmissionsCalculator';

describe('CommunityAvoidedEmissionsCalculator', () => {
  describe('calculateTransitShift', () => {
    it('calculates avoided emissions when shifting 20km commute from diesel car to Delhi Metro', () => {
      const result = CommunityAvoidedEmissionsCalculator.calculateTransitShift(
        'solo_diesel_car',
        20,
        'delhi_metro'
      );

      // Diesel: 0.115 g/km * 20 = 2.3 g PM2.5
      expect(result.avoidedPm25Grams).toBe(2.3);
      // 0.160 g/km * 20 = 3.2 g PM10
      expect(result.avoidedPm10Grams).toBe(3.2);
      // (0.165 - 0.016) * 20 = 2.98 kg CO2e
      expect(result.avoidedCo2eKg).toBe(2.98);
      expect(result.narrativeSummary).toContain('prevents 2.3 g of street PM2.5');
    });

    it('calculates carpooling modal shift (75% displacement)', () => {
      const result = CommunityAvoidedEmissionsCalculator.calculateTransitShift(
        'solo_petrol_car',
        10,
        'carpool'
      );

      // Petrol 0.035 * 10 * 0.75 = 0.2625 -> 0.263 g
      expect(result.avoidedPm25Grams).toBeCloseTo(0.263, 2);
      // CO2: 0.142 * 10 * 0.75 = 1.065 kg
      expect(result.avoidedCo2eKg).toBeCloseTo(1.065, 2);
    });
  });

  describe('calculateCleanNightShelterHeating', () => {
    it('calculates particulate and carbon elimination by replacing 5kg biomass warming fire', () => {
      const result = CommunityAvoidedEmissionsCalculator.calculateCleanNightShelterHeating(5, 8);

      // 5 kg * 8.5 g/kg = 42.5 g PM2.5
      expect(result.avoidedPm25Grams).toBe(42.5);
      // 5 kg * 14.2 g/kg = 71.0 g PM10
      expect(result.avoidedPm10Grams).toBe(71.0);
      // Carbon: (5 * 1.48) - (1.2 * 8 * 0.72) = 7.4 - 6.912 = 0.49 kg CO2e
      expect(result.avoidedCo2eKg).toBeCloseTo(0.49, 1);
    });
  });

  describe('calculateDustMistingSuppression', () => {
    it('calculates street dust suppression over 500 m2 driveway', () => {
      const result = CommunityAvoidedEmissionsCalculator.calculateDustMistingSuppression(500, 2);

      // 5 * 18.2 * 2 = 182 g PM2.5
      expect(result.avoidedPm25Grams).toBe(182.0);
      // 5 * 78.0 * 2 = 780 g PM10
      expect(result.avoidedPm10Grams).toBe(780.0);
      // Slight carbon cost for water pump electricity
      expect(result.avoidedCo2eKg).toBeLessThan(0);
    });
  });

  describe('calculateInductionCookingShift', () => {
    it('calculates avoided indoor smoke by shifting 3 meals/day from chulha to induction', () => {
      const result = CommunityAvoidedEmissionsCalculator.calculateInductionCookingShift(3);

      // 3 * 6.2 = 18.6 g PM2.5
      expect(result.avoidedPm25Grams).toBe(18.6);
      // 3 * (1.25 - 0.38) = 2.61 kg CO2e
      expect(result.avoidedCo2eKg).toBe(2.61);
    });
  });
});
