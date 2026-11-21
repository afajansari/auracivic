import { CpcbAqiCategory, PollutantKey, PollutantReadings } from '../../domain/air-quality/types';
import { CaaqmsStation } from './StationRegistry';

export type TelemetrySource = 'live' | 'mock_fallback';

export interface StationTelemetryReading {
  stationId: string;
  stationName: string;
  timestamp: string;
  hour: number;
  pollutants: Required<PollutantReadings>;
  aqi: number;
  category: CpcbAqiCategory;
  prominentPollutant: PollutantKey;
  subIndices: Partial<Record<PollutantKey, number>>;
  mixingHeightMeters: number;
  temperatureC: number;
  relativeHumidityPct: number;
  windSpeedMps: number;
  inversionStrengthDeltaC: number;
  dispersionIndex: number;
  isHotspot: boolean;
  source: TelemetrySource;
}

export interface ActivityWindow {
  startHour: number;
  endHour: number;
  description: string;
}

export interface StationDiurnalProfile {
  station: CaaqmsStation;
  generatedAt: string;
  currentReading: StationTelemetryReading;
  hourlyReadings: StationTelemetryReading[];
  optimalWindow: ActivityWindow;
  hazardousWindow: ActivityWindow;
}

export interface ITelemetryAdapter {
  getStationTelemetry(stationId: string, targetHour?: number): Promise<StationTelemetryReading>;
  getStationDiurnalProfile(stationId: string): Promise<StationDiurnalProfile>;
  getAllStationsCurrentTelemetry(targetHour?: number): Promise<StationTelemetryReading[]>;
}
