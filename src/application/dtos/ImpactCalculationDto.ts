import { GrapStageType } from '../../domain/air-quality/types';
import { HousingEnvelopeType } from '../../domain/persona/types';
import { AvoidedEmissionsResult } from '../../domain/routines/types';

export interface TransitShiftInputDto {
  modeFrom: 'solo_petrol_car' | 'solo_diesel_car' | 'two_wheeler';
  modeTo: 'delhi_metro' | 'carpool' | 'wfh';
  distanceKm: number;
}

export interface HeatingInterventionInputDto {
  biomassKgPrevented: number;
  electricHeaterHours?: number; // default 8
}

export interface CookingInterventionInputDto {
  mealsShiftedToInduction: number;
}

export interface DustMistingInterventionInputDto {
  areaTreatedM2: number;
  dailyPasses?: number; // default 2
}

export interface CalculateInterventionImpactRequestDto {
  baselineAqi: number;
  baselinePm25UgM3: number;
  roomVolumeM3?: number;
  housingType?: HousingEnvelopeType;
  weatherstrippingApplied?: boolean;
  purifierChoice?: 'none' | 'commercial_hepa' | 'corsi_rosenthal_merv13';
  indoorIncenseOrFumesPresent?: boolean;
  transitShift?: TransitShiftInputDto;
  heatingIntervention?: HeatingInterventionInputDto;
  cookingIntervention?: CookingInterventionInputDto;
  dustMistingIntervention?: DustMistingInterventionInputDto;
}

export interface IaqImpactDto {
  baselineIndoorPm25UgM3: number;
  optimizedIndoorPm25UgM3: number;
  indoorPm25ReductionUgM3: number;
  indoorPm25ReductionPct: number;
  cadrM3H: number;
  effectiveAirChangesPerHour: number;
  halfLifeClearingMins: number;
  indoorOutdoorRatio: number;
}

export interface CommunityEmissionsDto {
  avoidedPm25Grams: number;
  avoidedPm10Grams: number;
  avoidedCo2eKg: number;
  breakdown: {
    transit: AvoidedEmissionsResult | null;
    heating: AvoidedEmissionsResult | null;
    cooking: AvoidedEmissionsResult | null;
    dustMisting: AvoidedEmissionsResult | null;
  };
  narrativeSummaries: string[];
}

export interface GrapComplianceAssessmentDto {
  currentStage: GrapStageType;
  currentStageTitle: string;
  isVehicleCompliant: boolean;
  isHeatingCompliant: boolean;
  isSchoolClosureActive: boolean;
  schoolAffectedGrades: string;
  suggestedCitizenActions: string[];
}

export interface ImpactCalculationResultDto {
  iaq: IaqImpactDto;
  communityEmissions: CommunityEmissionsDto;
  grap: GrapComplianceAssessmentDto;
  calculatedAt: string;
}
