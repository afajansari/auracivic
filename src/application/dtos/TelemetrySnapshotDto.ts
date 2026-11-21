import {
  AviationVisibilityCategory,
  CpcbAqiCategory,
  DiurnalInversionData,
  GrapStageType,
  PollutantKey,
  PollutantReadings,
  WhoExceedanceResult,
} from '../../domain/air-quality/types';

export interface TelemetrySnapshotDto {
  stationId: string;
  stationName: string;
  latitude: number;
  longitude: number;
  timestamp: string; // ISO-8601
  readings: PollutantReadings;
  aqi: number;
  category: CpcbAqiCategory;
  prominentPollutant: PollutantKey;
  isCpcbValid: boolean;
  inversionHeightMeters: number;
  windSpeedMps: number;
  temperatureC: number;
  relativeHumidityPct: number;
  diurnalCurve: DiurnalInversionData[];
  whoExceedances: WhoExceedanceResult[];
  visibilityKm: number;
  aviationCategory: AviationVisibilityCategory;
  grapStage: GrapStageType;
}
