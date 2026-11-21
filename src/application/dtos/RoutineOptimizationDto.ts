import {
  ActivityCategory,
  ActivityExertionLevel,
  MicroenvironmentType,
  ProtectionTier,
} from '../../domain/routines/types';
import { ActivitySafetyRating, DiurnalInversionData } from '../../domain/air-quality/types';
import { FamilyAirProfile } from '../../domain/persona/types';

export interface PlannedActivityInputDto {
  id: string;
  title: string;
  scheduledHour: number; // 0-23
  durationHours: number; // default 1
  activityCategory: ActivityCategory;
  exertion: ActivityExertionLevel;
  protection: ProtectionTier;
  microenvironment: MicroenvironmentType;
  isFlexibleTime?: boolean;
}

export interface OptimizeDailyRoutineRequestDto {
  familyProfile: FamilyAirProfile;
  basePm25: number;
  diurnalProfile?: DiurnalInversionData[];
  plannedActivities?: PlannedActivityInputDto[];
}

export interface OptimizedSlotDto {
  hour: number;
  timeWindowLabel: string;
  activityTitle: string;
  activityCategory: ActivityCategory;
  microenvironment: MicroenvironmentType;
  safetyRating: ActivitySafetyRating;
  isShifted: boolean;
  originalHour?: number;
  baselineExertion: ActivityExertionLevel;
  recommendedExertion: ActivityExertionLevel;
  baselineProtection: ProtectionTier;
  recommendedProtection: ProtectionTier;
  outdoorPm25: number;
  effectivePm25: number;
  baselineInhaledDoseUg: number;
  optimizedInhaledDoseUg: number;
  avoidedDoseUg: number;
  recommendationNote: string;
}

export interface WindowAdvisoryDto {
  window: string;
  isRestricted: boolean;
  mixingHeightMeters: number;
  averagePm25: number;
  advisoryTitle: string;
  rationale: string;
  actionProtocol: string[];
}

export interface RoutineOptimizationResultDto {
  profileId: string;
  familyName: string;
  highestVulnerabilityScore: number;
  hasVulnerableMembers: boolean;
  morningInversionDangerWindow: WindowAdvisoryDto;
  afternoonConvectiveDispersionWindow: WindowAdvisoryDto;
  slots: OptimizedSlotDto[];
  totalBaselineDoseUg: number;
  totalOptimizedDoseUg: number;
  totalAvoidedDoseUg: number;
  avoidedDosePercentage: number;
  equivalentCigarettesAvoided: number;
  generatedAt: string;
}
