export type AgeCategory = 'infant' | 'child' | 'adult' | 'senior';

export type HealthCondition = 'asthma' | 'copd' | 'cardiac' | 'pregnancy' | 'none';

export interface FamilyMember {
  id: string;
  name: string;
  age: number;
  ageCategory: AgeCategory;
  conditions: HealthCondition[];
}

export type HousingEnvelopeType = 'sealed_apartment' | 'unsealed_masonry' | 'cross_ventilated';

export interface HousingEnvelope {
  type: HousingEnvelopeType;
  airPurifierPresent: boolean;
  purifierCadrM3H?: number;
  roomVolumeM3?: number;
  weatherstrippingPresent: boolean;
  indoorPlantsPresent: boolean;
  cookingFuelType: 'lpg_gas' | 'electric_induction' | 'biomass_chulha';
}

export type CommuteMode =
  | 'solo_car_petrol'
  | 'solo_car_diesel'
  | 'two_wheeler'
  | 'carpool'
  | 'delhi_metro'
  | 'ev'
  | 'wfh';

export interface CommuteHabit {
  mode: CommuteMode;
  dailyDistanceKm: number;
  peakMorningCommute: boolean; // Between 07:30 and 09:30 AM
}

export interface FamilyAirProfile {
  id: string;
  familyName: string;
  members: FamilyMember[];
  housing: HousingEnvelope;
  commute: CommuteHabit;
  preferredStationId: string;
}
