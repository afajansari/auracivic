import { describe, expect, it } from 'vitest';
import { OptimizeDailyRoutineUseCase } from '../../application/use-cases/OptimizeDailyRoutineUseCase';
import { InvalidPersonaConfigurationError } from '../../application/errors/InvalidPersonaConfigurationError';
import { FamilyAirProfile } from '../../domain/persona/types';

describe('OptimizeDailyRoutineUseCase', () => {
  const useCase = new OptimizeDailyRoutineUseCase();

  const standardProfile: FamilyAirProfile = {
    id: 'fam-1',
    familyName: 'Verma Family',
    preferredStationId: 'DL-DPCC-001',
    members: [
      { id: 'm1', name: 'Rohan', age: 34, ageCategory: 'adult', conditions: ['none'] },
      { id: 'm2', name: 'Simran', age: 32, ageCategory: 'adult', conditions: ['asthma'] },
      { id: 'm3', name: 'Dadaji', age: 72, ageCategory: 'senior', conditions: ['cardiac'] },
    ],
    housing: {
      type: 'unsealed_masonry',
      airPurifierPresent: false,
      weatherstrippingPresent: false,
      indoorPlantsPresent: false,
      cookingFuelType: 'lpg_gas',
    },
    commute: {
      mode: 'two_wheeler',
      dailyDistanceKm: 15,
      peakMorningCommute: true,
    },
  };

  it('generates 24-hour diurnal slots and calculates avoided dose', () => {
    const result = useCase.execute({
      familyProfile: standardProfile,
      basePm25: 250,
    });

    expect(result.slots).toHaveLength(24);
    expect(result.totalBaselineDoseUg).toBeGreaterThan(0);
    expect(result.totalOptimizedDoseUg).toBeLessThan(result.totalBaselineDoseUg);
    expect(result.totalAvoidedDoseUg).toBeGreaterThan(0);
    expect(result.equivalentCigarettesAvoided).toBeGreaterThan(0);
  });

  it('shifts morning outdoor exercise (06:00) during radiation inversion trap', () => {
    const result = useCase.execute({
      familyProfile: standardProfile,
      basePm25: 300,
    });

    const slot6 = result.slots.find((s) => s.hour === 6);
    expect(slot6).toBeDefined();
    expect(slot6?.isShifted).toBe(true);
    expect(slot6?.recommendedExertion).toBe('sedentary');
    expect(slot6?.microenvironment).toBe('indoor_home');
    expect(slot6?.avoidedDoseUg).toBeGreaterThan(0);
  });

  it('mandates N95/FFP2 respirator for morning commute during inversion', () => {
    const result = useCase.execute({
      familyProfile: standardProfile,
      basePm25: 280,
    });

    const slot8 = result.slots.find((s) => s.hour === 8);
    expect(slot8).toBeDefined();
    expect(slot8?.recommendedProtection).toBe('n95_ffp2');
  });

  it('identifies morning inversion danger and afternoon convective dispersion windows', () => {
    const result = useCase.execute({
      familyProfile: standardProfile,
      basePm25: 200,
    });

    expect(result.morningInversionDangerWindow.isRestricted).toBe(true);
    expect(result.morningInversionDangerWindow.mixingHeightMeters).toBeLessThan(200);
    expect(result.afternoonConvectiveDispersionWindow.isRestricted).toBe(false);
    expect(result.afternoonConvectiveDispersionWindow.mixingHeightMeters).toBeGreaterThan(1000);
  });

  it('throws InvalidPersonaConfigurationError on missing family members', () => {
    expect(() =>
      useCase.execute({
        familyProfile: { ...standardProfile, members: [] },
        basePm25: 200,
      })
    ).toThrow(InvalidPersonaConfigurationError);
  });

  it('throws InvalidPersonaConfigurationError when diurnalProfile is invalid or does not have 24 hours', () => {
    expect(() =>
      useCase.execute({
        familyProfile: standardProfile,
        basePm25: 200,
        diurnalProfile: [] as any,
      })
    ).toThrow(InvalidPersonaConfigurationError);
  });
});
