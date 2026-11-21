import { StateCreator } from 'zustand';
import {
  CaaqmsStation,
  DelhiZone,
  StationRegistry,
} from '@/infrastructure/telemetry/StationRegistry';
import {
  CpcbAqiResult,
  DiurnalInversionData,
  GrapEmergencyRule,
  OpticalVisibilityResult,
  PollutantReadings,
} from '@/domain/air-quality/types';
import { CpcbAqiCalculator } from '@/domain/air-quality/CpcbAqiCalculator';
import { DiurnalInversionModel } from '@/domain/air-quality/DiurnalInversionModel';
import { KoschmiederVisibilityCalculator } from '@/domain/air-quality/KoschmiederVisibilityCalculator';
import { GrapStageClassifier } from '@/domain/air-quality/GrapStageClassifier';
import type { RootStore } from './index';

export interface TelemetryState {
  activeStationId: string;
  stations: CaaqmsStation[];
  currentReadings: PollutantReadings;
  aqiResult: CpcbAqiResult;
  diurnalCurve: DiurnalInversionData[];
  selectedHour: number; // 0-23
  inversionHeightMeters: number;
  inversionTrappingActive: boolean;
  opticalVisibility: OpticalVisibilityResult;
  grapStage: GrapEmergencyRule;
  selectedZone: DelhiZone | 'ALL';
  hotspotsOnly: boolean;
  isLoading: boolean;
  lastUpdated: string | null;
  error: string | null;
  dataSource: 'live' | 'mock';
}

export interface TelemetryActions {
  setActiveStation: (stationId: string) => void;
  setSelectedHour: (hour: number) => void;
  setSelectedZone: (zone: DelhiZone | 'ALL') => void;
  setHotspotsOnly: (enabled: boolean) => void;
  setTelemetrySnapshot: (snapshot: {
    readings: PollutantReadings;
    aqi?: CpcbAqiResult;
    diurnalCurve?: DiurnalInversionData[];
    visibility?: OpticalVisibilityResult;
    dataSource?: 'live' | 'mock';
  }) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  refreshTelemetry: () => Promise<void>;
  resetTelemetry: () => void;
}

export type TelemetrySlice = TelemetryState & TelemetryActions;

const initialStations = StationRegistry.getAllStations();
const defaultStation = initialStations[0]; // Anand Vihar

const defaultReadings: PollutantReadings = {
  pm25: defaultStation.winterBaselinePm25,
  pm10: defaultStation.winterBaselinePm10,
  no2: defaultStation.winterBaselineNo2,
  so2: 24,
  co: 3.2,
  o3: 45,
};

const defaultAqi = CpcbAqiCalculator.calculateCompositeAqi(defaultReadings);
const defaultCurve: DiurnalInversionData[] = Array.from({ length: 24 }, (_, h) =>
  DiurnalInversionModel.calculateDiurnalPoint(h)
);

const currentHour = 8;
const defaultPoint = defaultCurve[currentHour];
const defaultVisibility = KoschmiederVisibilityCalculator.calculateVisibility({
  pm25UgM3: defaultReadings.pm25 ?? 420,
  pm10UgM3: defaultReadings.pm10 ?? 680,
  no2UgM3: defaultReadings.no2,
  relativeHumidityPct: defaultPoint.relativeHumidityPct,
});
const defaultGrap = GrapStageClassifier.classifyStage(defaultAqi.aqi);

export const createTelemetrySlice: StateCreator<
  RootStore,
  [],
  [],
  TelemetrySlice
> = (set, get) => ({
  activeStationId: defaultStation.stationId,
  stations: initialStations,
  currentReadings: defaultReadings,
  aqiResult: defaultAqi,
  diurnalCurve: defaultCurve,
  selectedHour: currentHour,
  inversionHeightMeters: defaultPoint.mixingHeightMeters,
  inversionTrappingActive: defaultPoint.mixingHeightMeters < 300,
  opticalVisibility: defaultVisibility,
  grapStage: defaultGrap,
  selectedZone: 'ALL',
  hotspotsOnly: false,
  isLoading: false,
  lastUpdated: new Date().toISOString(),
  error: null,
  dataSource: 'mock',

  setActiveStation: (stationId: string) => {
    const station = StationRegistry.getStationById(stationId);
    if (!station) return;

    const readings: PollutantReadings = {
      pm25: station.winterBaselinePm25,
      pm10: station.winterBaselinePm10,
      no2: station.winterBaselineNo2,
      so2: 22,
      co: 2.8,
      o3: 42,
    };

    const aqiResult = CpcbAqiCalculator.calculateCompositeAqi(readings);
    const selectedHour = get().selectedHour;
    const diurnalPoint = DiurnalInversionModel.calculateDiurnalPoint(selectedHour);
    const opticalVisibility = KoschmiederVisibilityCalculator.calculateVisibility({
      pm25UgM3: readings.pm25 ?? 300,
      pm10UgM3: readings.pm10 ?? 500,
      no2UgM3: readings.no2,
      relativeHumidityPct: diurnalPoint.relativeHumidityPct,
    });
    const grapStage = GrapStageClassifier.classifyStage(aqiResult.aqi);

    set({
      activeStationId: stationId,
      currentReadings: readings,
      aqiResult,
      opticalVisibility,
      grapStage,
      lastUpdated: new Date().toISOString(),
    });
  },

  setSelectedHour: (hour: number) => {
    const clampedHour = Math.max(0, Math.min(23, Math.floor(hour)));
    const curve = get().diurnalCurve;
    const point = curve[clampedHour] ?? DiurnalInversionModel.calculateDiurnalPoint(clampedHour);
    const readings = get().currentReadings;

    const visibility = KoschmiederVisibilityCalculator.calculateVisibility({
      pm25UgM3: readings.pm25 ?? 300,
      pm10UgM3: readings.pm10 ?? 500,
      no2UgM3: readings.no2,
      relativeHumidityPct: point.relativeHumidityPct,
    });

    set({
      selectedHour: clampedHour,
      inversionHeightMeters: point.mixingHeightMeters,
      inversionTrappingActive: point.mixingHeightMeters < 300,
      opticalVisibility: visibility,
    });
  },

  setSelectedZone: (zone: DelhiZone | 'ALL') => {
    set({ selectedZone: zone });
  },

  setHotspotsOnly: (enabled: boolean) => {
    set({ hotspotsOnly: enabled });
  },

  setTelemetrySnapshot: (snapshot) => {
    const readings = snapshot.readings;
    const aqiResult = snapshot.aqi ?? CpcbAqiCalculator.calculateCompositeAqi(readings);
    const curve = snapshot.diurnalCurve ?? get().diurnalCurve;
    const hour = get().selectedHour;
    const point = curve[hour] ?? DiurnalInversionModel.calculateDiurnalPoint(hour);
    const opticalVisibility =
      snapshot.visibility ??
      KoschmiederVisibilityCalculator.calculateVisibility({
        pm25UgM3: readings.pm25 ?? 300,
        pm10UgM3: readings.pm10 ?? 500,
        no2UgM3: readings.no2,
        relativeHumidityPct: point.relativeHumidityPct,
      });
    const grapStage = GrapStageClassifier.classifyStage(aqiResult.aqi);

    set({
      currentReadings: readings,
      aqiResult,
      diurnalCurve: curve,
      inversionHeightMeters: point.mixingHeightMeters,
      inversionTrappingActive: point.mixingHeightMeters < 300,
      opticalVisibility,
      grapStage,
      dataSource: snapshot.dataSource ?? 'live',
      lastUpdated: new Date().toISOString(),
      isLoading: false,
      error: null,
    });
  },

  setLoading: (isLoading: boolean) => {
    set({ isLoading });
  },

  setError: (error: string | null) => {
    set({ error, isLoading: false });
  },

  refreshTelemetry: async () => {
    set({ isLoading: true, error: null });
    try {
      const activeId = get().activeStationId;
      const station = StationRegistry.getStationById(activeId) ?? defaultStation;
      const readings: PollutantReadings = {
        pm25: station.winterBaselinePm25,
        pm10: station.winterBaselinePm10,
        no2: station.winterBaselineNo2,
        so2: 24,
        co: 3.0,
      };
      const aqiResult = CpcbAqiCalculator.calculateCompositeAqi(readings);
      set({
        currentReadings: readings,
        aqiResult,
        lastUpdated: new Date().toISOString(),
        isLoading: false,
      });
    } catch (err: unknown) {
      set({
        isLoading: false,
        error: err instanceof Error ? err.message : 'Telemetry update failed',
      });
    }
  },

  resetTelemetry: () => {
    set({
      activeStationId: defaultStation.stationId,
      currentReadings: defaultReadings,
      aqiResult: defaultAqi,
      diurnalCurve: defaultCurve,
      selectedHour: currentHour,
      inversionHeightMeters: defaultPoint.mixingHeightMeters,
      inversionTrappingActive: defaultPoint.mixingHeightMeters < 300,
      opticalVisibility: defaultVisibility,
      grapStage: defaultGrap,
      selectedZone: 'ALL',
      hotspotsOnly: false,
      isLoading: false,
      error: null,
      dataSource: 'mock',
    });
  },
});
