import { AgeCategory } from '../persona/types';

export type ActivitySafetyRating = 'optimal' | 'moderate' | 'unfavorable' | 'hazardous';

export type ActivityExertionLevel =
  | 'rest'
  | 'sedentary'
  | 'light_walk'
  | 'brisk_walk'
  | 'vigorous_exercise';

export type ProtectionTier =
  | 'none'
  | 'cloth_scarf'
  | 'surgical_3ply'
  | 'kn95'
  | 'n95_ffp2'
  | 'p100_elastomeric';

export type MicroenvironmentType =
  | 'indoor_home'
  | 'indoor_office'
  | 'transit_vehicle'
  | 'outdoor';

export type ActivityCategory =
  | 'indoor_rest'
  | 'office_work'
  | 'outdoor_commute'
  | 'errand'
  | 'outdoor_exercise';

export interface DiurnalTimeSlot {
  hour: number;
  activityCategory: ActivityCategory;
  exertion: ActivityExertionLevel;
  protection: ProtectionTier;
  microenvironment: MicroenvironmentType;
  durationHours: number;
}

export interface InhaledDoseResult {
  unmitigatedDoseUg: number;
  actualInhaledDoseUg: number;
  avoidedDoseUg: number;
  protectionEfficiencyPct: number;
  equivalentCigarettes: number;
  healthImpactLevel: 'minimal' | 'moderate' | 'high' | 'severe';
}

export interface AvoidedEmissionsResult {
  avoidedPm25Grams: number;
  avoidedPm10Grams: number;
  avoidedCo2eKg: number;
  narrativeSummary: string;
}

export interface InhalationDoseInput {
  ambientPm25UgM3: number;
  durationHours: number;
  exertion: ActivityExertionLevel;
  protection: ProtectionTier;
  ageCategory?: AgeCategory;
  hasRespiratoryCondition?: boolean;
}
