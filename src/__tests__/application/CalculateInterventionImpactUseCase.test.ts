import { describe, expect, it } from 'vitest';
import { CalculateInterventionImpactUseCase } from '../../application/use-cases/CalculateInterventionImpactUseCase';

describe('CalculateInterventionImpactUseCase', () => {
  const useCase = new CalculateInterventionImpactUseCase();

  it('computes IAQ equilibrium PM2.5 reduction with Corsi-Rosenthal Box and weatherstripping', () => {
    const result = useCase.execute({
      baselineAqi: 350,
      baselinePm25UgM3: 250,
      roomVolumeM3: 50,
      housingType: 'unsealed_masonry',
      weatherstrippingApplied: true,
      purifierChoice: 'corsi_rosenthal_merv13',
    });

    expect(result.iaq.baselineIndoorPm25UgM3).toBeCloseTo(182.1, 0);
    expect(result.iaq.optimizedIndoorPm25UgM3).toBeLessThan(10);
    expect(result.iaq.indoorPm25ReductionPct).toBeGreaterThan(90);
    expect(result.iaq.cadrM3H).toBe(480);
  });

  it('calculates deterministic transit shift emissions reduction', () => {
    const result = useCase.execute({
      baselineAqi: 280,
      baselinePm25UgM3: 150,
      transitShift: {
        modeFrom: 'solo_diesel_car',
        modeTo: 'delhi_metro',
        distanceKm: 20,
      },
    });

    expect(result.communityEmissions.avoidedPm25Grams).toBe(2.3);
    expect(result.communityEmissions.avoidedPm10Grams).toBe(3.2);
    expect(result.communityEmissions.avoidedCo2eKg).toBe(2.98);
  });

  it('calculates combined heating, cooking, and dust suppression emissions', () => {
    const result = useCase.execute({
      baselineAqi: 420,
      baselinePm25UgM3: 310,
      heatingIntervention: { biomassKgPrevented: 10, electricHeaterHours: 8 },
      cookingIntervention: { mealsShiftedToInduction: 3 },
      dustMistingIntervention: { areaTreatedM2: 500, dailyPasses: 2 },
    });

    expect(result.communityEmissions.avoidedPm25Grams).toBe(285.6);
    expect(result.communityEmissions.breakdown.heating).not.toBeNull();
    expect(result.communityEmissions.breakdown.cooking).not.toBeNull();
    expect(result.communityEmissions.breakdown.dustMisting).not.toBeNull();
  });

  it('evaluates GRAP stage and school closure status', () => {
    const result = useCase.execute({
      baselineAqi: 425,
      baselinePm25UgM3: 320,
    });

    expect(result.grap.currentStage).toBe('STAGE_III');
    expect(result.grap.isSchoolClosureActive).toBe(true);
    expect(result.grap.schoolAffectedGrades).toContain('Primary classes');
  });
});
