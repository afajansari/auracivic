import { describe, it, expect } from 'vitest';
import { GenerateIaqHackAdviceUseCase } from '@/application/use-cases/GenerateIaqHackAdviceUseCase';
import { CalculateInterventionImpactUseCase } from '@/application/use-cases/CalculateInterventionImpactUseCase';
import { IndoorAerosolPhysics } from '@/domain/routines/IndoorAerosolPhysics';

describe('IaqHacksLab Multi-Module Application & Physics Verification', () => {
  const iaqUseCase = new GenerateIaqHackAdviceUseCase();
  const impactUseCase = new CalculateInterventionImpactUseCase();

  it('validates 4 distinct IAQ hack modules are generated with full engineering specs', () => {
    const advice = iaqUseCase.execute({
      ambientPm25UgM3: 350,
      roomDimensions: { lengthMeters: 5, widthMeters: 4, ceilingHeightMeters: 2.8 },
      housing: {
        type: 'unsealed_masonry',
        airPurifierPresent: false,
        weatherstrippingPresent: false,
        indoorPlantsPresent: false,
        cookingFuelType: 'lpg_gas',
      },
      hasHighRiskVulnerableOccupants: false,
    });

    expect(advice.hacks).toHaveLength(4);

    const crHack = advice.hacks.find((h) => h.category === 'filtration');
    expect(crHack?.id).toBe('hack-cr-box');
    expect(crHack?.expectedPm25ReductionPct).toBeGreaterThanOrEqual(80);

    const sealingHack = advice.hacks.find((h) => h.category === 'sealing');
    expect(sealingHack?.id).toBe('hack-epdm-sealing');
    expect(sealingHack?.estimatedCostInr).toBeLessThanOrEqual(500);

    const botanicalHack = advice.hacks.find((h) => h.category === 'botanical');
    expect(botanicalHack?.id).toBe('hack-botanical-settling');

    const cookingHack = advice.hacks.find((h) => h.category === 'cooking_exhaust');
    expect(cookingHack?.id).toBe('hack-kitchen-exhaust');
  });

  it('validates weatherstripping intervention impact reduces penetration and ACH', () => {
    const impact = impactUseCase.execute({
      baselineAqi: 420,
      baselinePm25UgM3: 400,
      housingType: 'unsealed_masonry',
      weatherstrippingApplied: true,
      purifierChoice: 'none',
    });

    expect(impact.iaq.optimizedIndoorPm25UgM3).toBeLessThan(
      impact.iaq.baselineIndoorPm25UgM3
    );
    expect(impact.iaq.indoorPm25ReductionPct).toBeGreaterThan(0);
  });

  it('validates cooking exhaust protocol prioritizes urgency for gas cooking', () => {
    const gasAdvice = iaqUseCase.execute({
      ambientPm25UgM3: 200,
      roomDimensions: { lengthMeters: 4, widthMeters: 3, ceilingHeightMeters: 2.8 },
      housing: {
        type: 'unsealed_masonry',
        airPurifierPresent: false,
        weatherstrippingPresent: false,
        indoorPlantsPresent: false,
        cookingFuelType: 'lpg_gas',
      },
      hasHighRiskVulnerableOccupants: false,
    });

    const cookingHack = gasAdvice.hacks.find((h) => h.category === 'cooking_exhaust');
    expect(cookingHack?.actionUrgency).toBe('immediate');
  });
});
