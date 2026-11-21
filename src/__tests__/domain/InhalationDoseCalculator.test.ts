import { describe, expect, it } from 'vitest';
import { InhalationDoseCalculator } from '../../domain/routines/InhalationDoseCalculator';

describe('InhalationDoseCalculator', () => {
  describe('getVentilationRate', () => {
    it('returns standard minute ventilation rates across demographics', () => {
      // Adult
      expect(InhalationDoseCalculator.getVentilationRate('adult', 'rest')).toBe(0.4);
      expect(InhalationDoseCalculator.getVentilationRate('adult', 'sedentary')).toBe(0.55);
      expect(InhalationDoseCalculator.getVentilationRate('adult', 'vigorous_exercise')).toBe(2.8);

      // Child
      expect(InhalationDoseCalculator.getVentilationRate('child', 'sedentary')).toBe(0.38);

      // Infant
      expect(InhalationDoseCalculator.getVentilationRate('infant', 'sedentary')).toBe(0.24);

      // Senior
      expect(InhalationDoseCalculator.getVentilationRate('senior', 'light_walk')).toBe(0.9);
    });

    it('applies 15% increase for asthmatic or respiratory conditions', () => {
      const normalAdult = InhalationDoseCalculator.getVentilationRate('adult', 'light_walk', false);
      const asthmaticAdult = InhalationDoseCalculator.getVentilationRate('adult', 'light_walk', true);

      expect(asthmaticAdult).toBeCloseTo(normalAdult * 1.15, 2);
    });
  });

  describe('calculateDose', () => {
    it('calculates unmitigated exposure during 1 hour outdoor running in severe smog', () => {
      // 400 ug/m3 * 2.8 m3/h * 1h = 1120 ug
      const result = InhalationDoseCalculator.calculateDose({
        ambientPm25UgM3: 400,
        durationHours: 1,
        exertion: 'vigorous_exercise',
        protection: 'none',
        ageCategory: 'adult',
      });

      expect(result.unmitigatedDoseUg).toBe(1120);
      expect(result.actualInhaledDoseUg).toBe(1120);
      expect(result.avoidedDoseUg).toBe(0);
      expect(result.protectionEfficiencyPct).toBe(0);
      // 1120 / 264 = 4.24 cigarettes
      expect(result.equivalentCigarettes).toBe(4.24);
      expect(result.healthImpactLevel).toBe('severe');
    });

    it('calculates protection with N95 certified respirator (96% efficiency)', () => {
      const result = InhalationDoseCalculator.calculateDose({
        ambientPm25UgM3: 400,
        durationHours: 1,
        exertion: 'vigorous_exercise',
        protection: 'n95_ffp2',
        ageCategory: 'adult',
      });

      expect(result.unmitigatedDoseUg).toBe(1120);
      expect(result.actualInhaledDoseUg).toBeCloseTo(44.8, 1);
      expect(result.avoidedDoseUg).toBeCloseTo(1075.2, 1);
      expect(result.protectionEfficiencyPct).toBe(96.0);
      // 44.8 / 264 = 0.17 cigarettes
      expect(result.equivalentCigarettes).toBeLessThan(0.2);
      expect(result.healthImpactLevel).toBe('minimal');
    });

    it('calculates partial protection with cloth scarf (18% efficiency)', () => {
      const result = InhalationDoseCalculator.calculateDose({
        ambientPm25UgM3: 300,
        durationHours: 2,
        exertion: 'light_walk',
        protection: 'cloth_scarf',
        ageCategory: 'adult',
      });

      // 300 * 1.0 * 2 = 600 ug
      expect(result.unmitigatedDoseUg).toBe(600);
      expect(result.protectionEfficiencyPct).toBe(18.0);
      expect(result.actualInhaledDoseUg).toBe(492);
      expect(result.avoidedDoseUg).toBe(108);
      // 492 / 264 = 1.86 cigarettes
      expect(result.equivalentCigarettes).toBe(1.86);
      expect(result.healthImpactLevel).toBe('high');
    });
  });
});
