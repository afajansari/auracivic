import { describe, expect, it } from 'vitest';
import { GenerateIaqHackAdviceUseCase } from '../../application/use-cases/GenerateIaqHackAdviceUseCase';
import { InvalidPersonaConfigurationError } from '../../application/errors/InvalidPersonaConfigurationError';

describe('GenerateIaqHackAdviceUseCase', () => {
  const useCase = new GenerateIaqHackAdviceUseCase();

  const standardHousing = {
    type: 'unsealed_masonry' as const,
    airPurifierPresent: false,
    weatherstrippingPresent: false,
    indoorPlantsPresent: false,
    cookingFuelType: 'lpg_gas' as const,
  };

  it('calculates room volume and required CADR at 5 ACH standard', () => {
    const result = useCase.execute({
      roomDimensions: { lengthMeters: 5, widthMeters: 4, ceilingHeightMeters: 3 }, // 60 m3
      housing: standardHousing,
      ambientPm25UgM3: 200,
    });

    expect(result.metrics.floorAreaM2).toBe(20);
    expect(result.metrics.roomVolumeM3).toBe(60);
    expect(result.metrics.targetAirChangesPerHour).toBe(5);
    expect(result.metrics.requiredCadrM3H).toBe(300); // 60 * 5 = 300 m3/h
  });

  it('generates 4 tailored hacks with Corsi-Rosenthal bill of materials', () => {
    const result = useCase.execute({
      roomDimensions: { lengthMeters: 4, widthMeters: 3.5 },
      housing: standardHousing,
      ambientPm25UgM3: 220,
    });

    expect(result.hacks).toHaveLength(4);
    const crHack = result.hacks.find((h) => h.id === 'hack-cr-box');
    expect(crHack).toBeDefined();
    expect(crHack?.cadrDeliveredM3H).toBe(480);
    expect(crHack?.estimatedCostInr).toBe(3600);

    expect(result.corsiRosenthalBom.filterQuantity).toBe(4);
    expect(result.corsiRosenthalBom.cadrYieldM3H).toBe(480);
  });

  it('raises critical vulnerability alert when ambient PM2.5 >= 300 or sensitive occupants exist', () => {
    const result = useCase.execute({
      roomDimensions: { lengthMeters: 4, widthMeters: 4 },
      housing: standardHousing,
      ambientPm25UgM3: 350,
      hasHighRiskVulnerableOccupants: true,
    });

    expect(result.vulnerabilityAlert).toBeDefined();
    expect(result.vulnerabilityAlert).toContain('Critical Vulnerability Warning');
    const crHack = result.hacks.find((h) => h.id === 'hack-cr-box');
    expect(crHack?.actionUrgency).toBe('immediate');
  });

  it('throws InvalidPersonaConfigurationError on non-positive room dimensions', () => {
    expect(() =>
      useCase.execute({
        roomDimensions: { lengthMeters: 0, widthMeters: -5 },
        housing: standardHousing,
        ambientPm25UgM3: 150,
      })
    ).toThrow(InvalidPersonaConfigurationError);
  });
});
