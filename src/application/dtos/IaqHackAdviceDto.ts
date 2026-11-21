import { HousingEnvelope } from '../../domain/persona/types';

export interface RoomDimensionsInputDto {
  lengthMeters: number;
  widthMeters: number;
  ceilingHeightMeters?: number; // default 2.8m
}

export interface GenerateIaqHackAdviceRequestDto {
  roomDimensions: RoomDimensionsInputDto;
  housing: HousingEnvelope;
  ambientPm25UgM3: number;
  hasHighRiskVulnerableOccupants?: boolean;
}

export interface IaqHackItemDto {
  id: string;
  title: string;
  category: 'filtration' | 'sealing' | 'botanical' | 'cooking_exhaust';
  actionUrgency: 'immediate' | 'recommended' | 'preventive';
  estimatedCostInr: number;
  difficulty: 'easy' | 'moderate' | 'advanced';
  diyTimeMinutes: number;
  expectedPm25ReductionPct: number;
  cadrDeliveredM3H: number;
  materialsNeeded: string[];
  executionSteps: string[];
  scientificPhysicsRationale: string;
}

export interface IaqRoomMetricsDto {
  floorAreaM2: number;
  roomVolumeM3: number;
  targetAirChangesPerHour: number; // 5.0 ACH
  requiredCadrM3H: number;
  baselineEquilibriumIndoorPm25UgM3: number;
  postHackEquilibriumIndoorPm25UgM3: number;
  totalIndoorPm25ReductionPct: number;
}

export interface CorsiRosenthalBillOfMaterialsDto {
  boxFanSpec: string;
  mervFilterSpec: string;
  filterQuantity: number;
  tapeAndShroudSpec: string;
  estimatedTotalCostInr: number;
  cadrYieldM3H: number;
}

export interface IaqHackAdviceResultDto {
  metrics: IaqRoomMetricsDto;
  hacks: IaqHackItemDto[];
  corsiRosenthalBom: CorsiRosenthalBillOfMaterialsDto;
  vulnerabilityAlert?: string;
  generatedAt: string;
}
