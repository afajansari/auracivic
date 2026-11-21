import { describe, expect, it } from 'vitest';
import { IndoorAerosolPhysics } from '../../domain/routines/IndoorAerosolPhysics';

describe('IndoorAerosolPhysics', () => {
  describe('calculateEquilibrium', () => {
    it('calculates unpurified indoor concentration based on envelope infiltration', () => {
      // 300 ug/m3 outdoor, 50 m3 room, AER 1.5, P 0.85, CADR 0, kDep 0.2
      // totalRemoval = 1.5 + 0.2 = 1.7
      // C_indoor = (300 * 0.85 * 1.5) / 1.7 = 382.5 / 1.7 = 225.0 ug/m3
      const result = IndoorAerosolPhysics.calculateEquilibrium({
        outdoorPm25UgM3: 300,
        roomVolumeM3: 50,
        airExchangeRatePerHr: 1.5,
        penetrationFactor: 0.85,
        purifierCadrM3H: 0,
      });

      expect(result.equilibriumIndoorPm25UgM3).toBe(225.0);
      expect(result.indoorOutdoorRatio).toBe(0.75);
      expect(result.percentageReduction).toBe(25.0);
    });

    it('calculates massive reduction when operating high-CADR air purifier', () => {
      // 400 ug/m3 outdoor, 50 m3 room, sealed AER 0.5, P 0.45, CADR 300 (commercial HEPA)
      // purifierEquivalentAer = 300 / 50 = 6.0
      // totalRemoval = 0.5 + 0.2 + 6.0 = 6.7
      // C_indoor = (400 * 0.45 * 0.5) / 6.7 = 90 / 6.7 = 13.4 ug/m3
      const result = IndoorAerosolPhysics.calculateEquilibrium({
        outdoorPm25UgM3: 400,
        roomVolumeM3: 50,
        airExchangeRatePerHr: 0.5,
        penetrationFactor: 0.45,
        purifierCadrM3H: 300,
      });

      expect(result.equilibriumIndoorPm25UgM3).toBeLessThan(15);
      expect(result.percentageReduction).toBeGreaterThan(95);
      expect(result.timeToReachHalfConcentrationMins).toBeLessThan(10);
    });
  });

  describe('simulateCorsiRosenthalBox', () => {
    it('simulates DIY 4-filter Corsi-Rosenthal box performance', () => {
      const result = IndoorAerosolPhysics.simulateCorsiRosenthalBox(450, 48, true);

      // Outdoor is 450 ug/m3 (Severe smog)
      expect(result.equilibriumIndoorPm25UgM3).toBeLessThan(15); // Cleans down to WHO guideline levels
      expect(result.percentageReduction).toBeGreaterThan(96);
      expect(result.effectiveAirChangesPerHour).toBeGreaterThan(10);
    });
  });

  describe('comparePurifierTechnologies', () => {
    it('demonstrates superior performance of Corsi-Rosenthal box vs unpurified room', () => {
      const comparison = IndoorAerosolPhysics.comparePurifierTechnologies(350, 50);

      expect(comparison.baselineNoFilter.equilibriumIndoorPm25UgM3).toBeGreaterThan(150);
      expect(comparison.commercialHepa.equilibriumIndoorPm25UgM3).toBeLessThan(40);
      expect(comparison.corsiRosenthalBox.equilibriumIndoorPm25UgM3).toBeLessThan(20);
      expect(comparison.corsiRosenthalBox.percentageReduction).toBeGreaterThan(
        comparison.commercialHepa.percentageReduction
      );
    });
  });
});
