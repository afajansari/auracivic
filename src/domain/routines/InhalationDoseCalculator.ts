import { AgeCategory } from '../persona/types';
import {
  ActivityExertionLevel,
  InhalationDoseInput,
  InhaledDoseResult,
  ProtectionTier,
} from './types';

export class InhalationDoseCalculator {
  public static readonly CIGARETTE_EQUIVALENCE_UG = 264.0; // Berkeley Earth standard (22 ug/m3 * 12 m3/day = 264 ug)

  public static readonly VENTILATION_RATES_M3_H: Record<
    AgeCategory,
    Record<ActivityExertionLevel, number>
  > = {
    adult: {
      rest: 0.4,
      sedentary: 0.55,
      light_walk: 1.0,
      brisk_walk: 1.5,
      vigorous_exercise: 2.8,
    },
    child: {
      rest: 0.28,
      sedentary: 0.38,
      light_walk: 0.65,
      brisk_walk: 1.0,
      vigorous_exercise: 1.8,
    },
    infant: {
      rest: 0.18,
      sedentary: 0.24,
      light_walk: 0.4,
      brisk_walk: 0.6,
      vigorous_exercise: 1.0,
    },
    senior: {
      rest: 0.38,
      sedentary: 0.5,
      light_walk: 0.9,
      brisk_walk: 1.35,
      vigorous_exercise: 2.2,
    },
  };

  public static readonly PROTECTION_EFFICIENCIES: Record<ProtectionTier, number> = {
    none: 0.0,
    cloth_scarf: 0.18,
    surgical_3ply: 0.42,
    kn95: 0.82,
    n95_ffp2: 0.96,
    p100_elastomeric: 0.995,
  };

  public static getVentilationRate(
    ageCategory: AgeCategory = 'adult',
    exertion: ActivityExertionLevel = 'sedentary',
    hasCondition = false
  ): number {
    const baseRate = this.VENTILATION_RATES_M3_H[ageCategory][exertion];
    return hasCondition ? Number((baseRate * 1.15).toFixed(3)) : baseRate;
  }

  public static calculateDose(input: InhalationDoseInput): InhaledDoseResult {
    const cAmbient = Math.max(0, input.ambientPm25UgM3);
    const duration = Math.max(0, input.durationHours);
    const age = input.ageCategory ?? 'adult';
    const vBreathing = this.getVentilationRate(age, input.exertion, input.hasRespiratoryCondition);
    const eta = this.PROTECTION_EFFICIENCIES[input.protection] ?? 0.0;

    const unmitigatedDoseUg = Number((cAmbient * vBreathing * duration).toFixed(2));
    const actualInhaledDoseUg = Number((unmitigatedDoseUg * (1 - eta)).toFixed(2));
    const avoidedDoseUg = Number((unmitigatedDoseUg - actualInhaledDoseUg).toFixed(2));
    const protectionEfficiencyPct = Number((eta * 100).toFixed(1));

    const equivalentCigarettes = Number(
      (actualInhaledDoseUg / this.CIGARETTE_EQUIVALENCE_UG).toFixed(2)
    );

    let healthImpactLevel: 'minimal' | 'moderate' | 'high' | 'severe' = 'minimal';
    if (equivalentCigarettes >= 3.0) {
      healthImpactLevel = 'severe';
    } else if (equivalentCigarettes >= 1.0) {
      healthImpactLevel = 'high';
    } else if (equivalentCigarettes >= 0.2) {
      healthImpactLevel = 'moderate';
    }

    return {
      unmitigatedDoseUg,
      actualInhaledDoseUg,
      avoidedDoseUg,
      protectionEfficiencyPct,
      equivalentCigarettes,
      healthImpactLevel,
    };
  }
}
