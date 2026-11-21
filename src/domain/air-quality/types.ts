export type CpcbAqiCategory =
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe';

export interface PollutantReadings {
  pm25?: number; // ug/m3 (24-hr)
  pm10?: number; // ug/m3 (24-hr)
  no2?: number;  // ug/m3 (24-hr)
  so2?: number;  // ug/m3 (24-hr)
  co?: number;   // mg/m3 (8-hr)
  o3?: number;   // ug/m3 (8-hr)
  nh3?: number;  // ug/m3 (24-hr)
  pb?: number;   // ug/m3 (24-hr)
}

export type PollutantKey = keyof PollutantReadings;

export interface CpcbAqiResult {
  aqi: number;
  category: CpcbAqiCategory;
  prominentPollutant: PollutantKey;
  subIndices: Partial<Record<PollutantKey, number>>;
  isValid: boolean;
  validationMessage?: string;
}

export type AviationVisibilityCategory = 'CAT-I' | 'CAT-II' | 'CAT-III' | 'Normal';

export interface OpticalVisibilityResult {
  extinctionCoefficientKmInv: number;
  visibilityKm: number;
  visibilityMeters: number;
  aviationCategory: AviationVisibilityCategory;
  hygroscopicFactor: number;
  particulateScatteringCoeff: number;
  particulateAbsorptionCoeff: number;
  gasAbsorptionCoeff: number;
  rayleighScatteringCoeff: number;
}

export type ActivitySafetyRating = 'optimal' | 'moderate' | 'hazardous';

export interface DiurnalInversionData {
  hour: number;
  mixingHeightMeters: number;
  temperatureC: number;
  inversionStrengthDeltaC: number;
  relativeHumidityPct: number;
  windSpeedKmh?: number;
  dispersionIndex: number; // Ventilation Coefficient (H_mix * Wind) in m2/s
  recommendedOutdoorActivity: ActivitySafetyRating;
  scalingFactor: number;
}

export type GrapStageType = 'NONE' | 'STAGE_I' | 'STAGE_II' | 'STAGE_III' | 'STAGE_IV';

export interface GrapEmergencyRule {
  stage: GrapStageType;
  title: string;
  triggerAqiMin: number;
  triggerAqiMax: number;
  vehicularRestrictions: string[];
  industrialDirectives: string[];
  civicAndSchoolDirectives: string[];
  citizenActionDirectives: string[];
}

export type HealthRiskSeverity = 'minimal' | 'moderate' | 'high' | 'hazardous' | 'catastrophic';

export interface WhoExceedanceResult {
  pollutant: PollutantKey;
  ambientConcentration: number;
  whoLimit: number;
  averagingPeriod: '24h' | '8h' | 'annual';
  exceedanceRatio: number;
  exceedancePercentage: number;
  healthRiskSeverity: HealthRiskSeverity;
}
