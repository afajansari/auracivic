import { describe, it, expect } from 'vitest';
import { IndoorAerosolPhysics } from '@/domain/routines/IndoorAerosolPhysics';
import { GenerateIaqHackAdviceUseCase } from '@/application/use-cases/GenerateIaqHackAdviceUseCase';

describe('CorsiRosenthalBoxSimulator Physics & Domain Models', () => {
  const iaqUseCase = new GenerateIaqHackAdviceUseCase();

  it('calculates mass balance equilibrium with Corsi-Rosenthal unit using IndoorAerosolPhysics', () => {
    const outdoorPm25 = 400;
    const roomVolumeM3 = 60;

    const baseline = IndoorAerosolPhysics.calculateEquilibrium({
      outdoorPm25UgM3: outdoorPm25,
      roomVolumeM3,
      airExchangeRatePerHr: 1.2,
      penetrationFactor: 0.85,
      purifierCadrM3H: 0,
    });

    const withCrBox = IndoorAerosolPhysics.calculateEquilibrium({
      outdoorPm25UgM3: outdoorPm25,
      roomVolumeM3,
      airExchangeRatePerHr: 0.45,
      penetrationFactor: 0.35,
      purifierCadrM3H: IndoorAerosolPhysics.CORSI_ROSENTHAL_CADR_M3_H, // 480 m3/h
    });

    expect(baseline.equilibriumIndoorPm25UgM3).toBeGreaterThan(250);
    expect(withCrBox.equilibriumIndoorPm25UgM3).toBeLessThan(35);
    expect(withCrBox.percentageReduction).toBeGreaterThanOrEqual(90);
    expect(withCrBox.effectiveAirChangesPerHour).toBeGreaterThanOrEqual(8.0);
  });

  it('compares technology performance between no-filter, commercial HEPA, and Corsi-Rosenthal', () => {
    const techComparison = IndoorAerosolPhysics.comparePurifierTechnologies(380, 55);

    expect(techComparison.corsiRosenthalBox.equilibriumIndoorPm25UgM3).toBeLessThan(
      techComparison.commercialHepa.equilibriumIndoorPm25UgM3
    );
    expect(techComparison.corsiRosenthalBox.effectiveAirChangesPerHour).toBeGreaterThan(
      techComparison.commercialHepa.effectiveAirChangesPerHour
    );
  });

  it('generates bill of materials and physics advice via GenerateIaqHackAdviceUseCase', () => {
    const result = iaqUseCase.execute({
      ambientPm25UgM3: 420,
      roomDimensions: { lengthMeters: 5.5, widthMeters: 4.2, ceilingHeightMeters: 2.8 },
      housing: {
        type: 'unsealed_masonry',
        airPurifierPresent: false,
        weatherstrippingPresent: false,
        indoorPlantsPresent: false,
        cookingFuelType: 'lpg_gas',
      },
      hasHighRiskVulnerableOccupants: true,
    });

    expect(result.corsiRosenthalBom).toBeDefined();
    expect(result.corsiRosenthalBom.filterQuantity).toBe(4);
    expect(result.corsiRosenthalBom.cadrYieldM3H).toBe(IndoorAerosolPhysics.CORSI_ROSENTHAL_CADR_M3_H);
    expect(result.corsiRosenthalBom.estimatedTotalCostInr).toBeLessThan(5000);
    expect(result.metrics.roomVolumeM3).toBeCloseTo(64.7, 1);
    expect(result.vulnerabilityAlert).toBeDefined();
  });

  it('asserts particulate half-life decreases with increasing CADR', () => {
    const smallVolume = 40;
    const fastClearance = IndoorAerosolPhysics.calculateEquilibrium({
      outdoorPm25UgM3: 300,
      roomVolumeM3: smallVolume,
      airExchangeRatePerHr: 0.5,
      penetrationFactor: 0.4,
      purifierCadrM3H: 480,
    });

    // Time to reach half concentration should be under 4 minutes for high ACH
    expect(fastClearance.timeToReachHalfConcentrationMins).toBeLessThan(4.0);
  });
});
