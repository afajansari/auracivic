import { z } from 'zod';
import { AgeCategory, CommuteMode, FamilyMember, HealthCondition, HousingEnvelopeType } from '@/domain/persona/types';

export const familyMemberSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name is required'),
  age: z.number().int().min(0, 'Age cannot be negative').max(120, 'Age must be <= 120'),
  ageCategory: z.enum(['infant', 'child', 'adult', 'senior'] as const),
  conditions: z.array(z.enum(['asthma', 'copd', 'cardiac', 'pregnancy', 'none'] as const)),
});

export const demographicsSchema = z.object({
  familyName: z.string().min(1, 'Family name is required').max(60, 'Family name too long'),
  hasInfantUnder2: z.boolean().default(false),
  hasChildSchoolAge: z.boolean().default(false),
  hasSeniorOver65: z.boolean().default(false),
  hasAsthmaCopd: z.boolean().default(false),
  hasCardiacCondition: z.boolean().default(false),
  hasPregnantMember: z.boolean().default(false),
  hasPets: z.boolean().default(false),
  members: z.array(familyMemberSchema).min(1, 'At least one family member is required'),
});

export const housingEnvelopeSchema = z.object({
  type: z.enum(['sealed_apartment', 'unsealed_masonry', 'cross_ventilated'] as const),
  floorLevel: z.number().int().min(0, 'Floor cannot be negative').max(60, 'Max floor 60').default(2),
  airPurifierCount: z.number().int().min(0).max(10).default(0),
  airPurifierPresent: z.boolean().default(false),
  purifierCadrM3H: z.number().min(0).max(2000).default(0),
  roomVolumeM3: z.number().min(10).max(1000).default(75),
  weatherstrippingPresent: z.boolean().default(false),
  indoorPlantsPresent: z.boolean().default(false),
  cookingFuelType: z.enum(['lpg_gas', 'electric_induction', 'biomass_chulha'] as const).default('lpg_gas'),
});

export const commuteHabitSchema = z.object({
  mode: z.enum([
    'solo_car_petrol',
    'solo_car_diesel',
    'two_wheeler',
    'carpool',
    'delhi_metro',
    'ev',
    'wfh',
  ] as const),
  dailyDistanceKm: z.number().min(0, 'Distance cannot be negative').max(200, 'Max 200 km').default(15),
  departureTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:MM)').default('08:30'),
  peakMorningCommute: z.boolean().default(true),
});

export const familyProfileFormSchema = z.object({
  demographics: demographicsSchema,
  housing: housingEnvelopeSchema,
  commute: commuteHabitSchema,
  preferredStationId: z.string().default('DL-DPCC-001'),
});

export type FamilyMemberValues = z.infer<typeof familyMemberSchema>;
export type DemographicsValues = z.infer<typeof demographicsSchema>;
export type HousingEnvelopeValues = z.infer<typeof housingEnvelopeSchema>;
export type CommuteHabitValues = z.infer<typeof commuteHabitSchema>;
export type FamilyProfileFormValues = z.infer<typeof familyProfileFormSchema>;

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface VulnerabilityScoreDetails {
  multiplier: number;
  riskLevel: RiskLevel;
  demographicPenalty: number;
  housingFactor: number;
  commuteFactor: number;
  guidanceText: string;
}

export function buildMembersFromDemographics(demographics: DemographicsValues): FamilyMember[] {
  const members: FamilyMember[] = [
    {
      id: 'mem-primary',
      name: `${demographics.familyName} Primary`,
      age: 35,
      ageCategory: 'adult',
      conditions: demographics.hasAsthmaCopd ? ['asthma'] : ['none'],
    },
  ];
  if (demographics.hasInfantUnder2) {
    members.push({ id: 'mem-infant', name: 'Infant Child', age: 1, ageCategory: 'infant', conditions: ['none'] });
  }
  if (demographics.hasSeniorOver65) {
    members.push({
      id: 'mem-senior',
      name: 'Senior Elder',
      age: 70,
      ageCategory: 'senior',
      conditions: demographics.hasCardiacCondition ? ['cardiac'] : ['none'],
    });
  }
  if (demographics.hasPregnantMember) {
    members.push({ id: 'mem-pregnant', name: 'Expecting Member', age: 30, ageCategory: 'adult', conditions: ['pregnancy'] });
  }
  return members;
}

export function calculateVulnerabilityMultiplier(
  demographics: DemographicsValues,
  housing: HousingEnvelopeValues,
  commute: CommuteHabitValues
): VulnerabilityScoreDetails {
  let demographicPenalty = 0.0;
  if (demographics.hasInfantUnder2) demographicPenalty += 0.8;
  if (demographics.hasAsthmaCopd) demographicPenalty += 0.7;
  if (demographics.hasCardiacCondition) demographicPenalty += 0.6;
  if (demographics.hasSeniorOver65) demographicPenalty += 0.5;
  if (demographics.hasPregnantMember) demographicPenalty += 0.5;

  let housingFactor = housing.type === 'sealed_apartment' ? 0.7 : housing.type === 'cross_ventilated' ? 1.2 : 1.0;
  if (housing.weatherstrippingPresent) housingFactor = Math.max(0.5, housingFactor - 0.2);
  if (housing.airPurifierPresent || housing.airPurifierCount > 0) housingFactor = Math.max(0.4, housingFactor - 0.3);

  let commuteFactor = commute.mode === 'two_wheeler' ? 1.4 : commute.mode === 'delhi_metro' || commute.mode === 'wfh' ? 0.7 : 1.0;
  if (commute.peakMorningCommute) commuteFactor += 0.2;

  const rawScore = (1.0 + demographicPenalty) * housingFactor * commuteFactor;
  const multiplier = Number(Math.min(3.5, Math.max(1.0, rawScore)).toFixed(2));
  const riskLevel = getRiskLevel(multiplier);
  const guidanceText = getHealthGuidance(riskLevel, demographics.hasAsthmaCopd || demographics.hasInfantUnder2);

  return { multiplier, riskLevel, demographicPenalty, housingFactor, commuteFactor, guidanceText };
}

export function getRiskLevel(multiplier: number): RiskLevel {
  if (multiplier >= 2.8) return 'critical';
  if (multiplier >= 2.0) return 'high';
  if (multiplier >= 1.4) return 'moderate';
  return 'low';
}

export function getHealthGuidance(riskLevel: RiskLevel, hasSensitiveMember: boolean): string {
  if (riskLevel === 'critical') {
    return 'Critical Exposure Alert: Extreme physiological risk during nocturnal inversion. Avoid all morning outdoor exposure (06:00-09:30) and run indoor filtration continuously.';
  }
  if (riskLevel === 'high') {
    return 'High Vulnerability: Sensitive members present. Mandate N95 respirators during transit, seal windows, and ventilate exclusively during afternoon solar hours.';
  }
  if (riskLevel === 'moderate') {
    return 'Moderate Risk: Standard urban exposure. Recommended to wear protective masks during peak rush hour and utilize indoor air purifiers.';
  }
  return 'Low Vulnerability Baseline: Continue routine schedule, prefer metro transit, and practice natural convective ventilation during afternoon golden hours.';
}

export const DEFAULT_WIZARD_VALUES: FamilyProfileFormValues = {
  demographics: {
    familyName: 'Sharma Family',
    hasInfantUnder2: false,
    hasChildSchoolAge: true,
    hasSeniorOver65: true,
    hasAsthmaCopd: true,
    hasCardiacCondition: false,
    hasPregnantMember: false,
    hasPets: false,
    members: [
      { id: 'mem-1', name: 'Rohan Sharma', age: 34, ageCategory: 'adult', conditions: ['none'] },
      { id: 'mem-2', name: 'Priya Sharma', age: 32, ageCategory: 'adult', conditions: ['asthma'] },
      { id: 'mem-3', name: 'Savitri Sharma', age: 68, ageCategory: 'senior', conditions: ['cardiac'] },
    ],
  },
  housing: {
    type: 'unsealed_masonry',
    floorLevel: 2,
    airPurifierCount: 1,
    airPurifierPresent: true,
    purifierCadrM3H: 250,
    roomVolumeM3: 75,
    weatherstrippingPresent: false,
    indoorPlantsPresent: true,
    cookingFuelType: 'lpg_gas',
  },
  commute: {
    mode: 'solo_car_petrol',
    dailyDistanceKm: 18,
    departureTime: '08:30',
    peakMorningCommute: true,
  },
  preferredStationId: 'DL-DPCC-001',
};
