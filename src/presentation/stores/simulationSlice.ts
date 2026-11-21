import { StateCreator } from 'zustand';
import { IndoorAerosolPhysics } from '@/domain/routines/IndoorAerosolPhysics';
import { CommunityAvoidedEmissionsCalculator } from '@/domain/routines/CommunityAvoidedEmissionsCalculator';
import { GrapStageClassifier } from '@/domain/air-quality/GrapStageClassifier';
import { GrapStageType } from '@/domain/air-quality/types';
import type { RootStore } from './index';

export interface SimulationState {
  // Scenario inputs
  purifierCadrM3H: number;
  corsiRosenthalCount: number;
  windowSealingApplied: boolean;
  transitKmShift: number;
  transitShiftMode: 'delhi_metro' | 'carpool' | 'wfh';
  baselineTransitMode: 'solo_petrol_car' | 'solo_diesel_car' | 'two_wheeler';
  inductionCookingShift: boolean;
  roadDustMistingActive: boolean;
  oddEvenCompliance: boolean;
  cleanNightShelterHeating: boolean;

  // Real-time reactive calculation results
  indoorPm25Baseline: number;
  indoorPm25Simulated: number;
  indoorPm25ReductionPct: number;
  effectiveAirChangesPerHour: number;
  timeToCleanHalfConcentrationMins: number;
  avoidedDailyPm25Grams: number;
  avoidedDailyPm10Grams: number;
  avoidedDailyCo2eKg: number;
  projectedGrapStage: GrapStageType;
  narrativeSummary: string;
}

export interface SimulationActions {
  setPurifierCadr: (cadr: number) => void;
  setCorsiRosenthalCount: (count: number) => void;
  setWindowSealingApplied: (applied: boolean) => void;
  setTransitKmShift: (km: number) => void;
  setTransitShiftMode: (mode: 'delhi_metro' | 'carpool' | 'wfh') => void;
  setBaselineTransitMode: (mode: 'solo_petrol_car' | 'solo_diesel_car' | 'two_wheeler') => void;
  setInductionCookingShift: (shifted: boolean) => void;
  setRoadDustMistingActive: (active: boolean) => void;
  setOddEvenCompliance: (active: boolean) => void;
  setCleanNightShelterHeating: (active: boolean) => void;
  recalculateSimulation: (ambientPm25?: number, roomVolumeM3?: number) => void;
  resetSimulation: () => void;
}

export type SimulationSlice = SimulationState & SimulationActions;

const DEFAULT_CADR = 0;
const DEFAULT_CORSI = 0;
const DEFAULT_ROOM_VOLUME = 75;

export const createSimulationSlice: StateCreator<
  RootStore,
  [],
  [],
  SimulationSlice
> = (set, get) => ({
  purifierCadrM3H: DEFAULT_CADR,
  corsiRosenthalCount: DEFAULT_CORSI,
  windowSealingApplied: false,
  transitKmShift: 0,
  transitShiftMode: 'delhi_metro',
  baselineTransitMode: 'solo_petrol_car',
  inductionCookingShift: false,
  roadDustMistingActive: false,
  oddEvenCompliance: false,
  cleanNightShelterHeating: false,

  indoorPm25Baseline: 297.5,
  indoorPm25Simulated: 297.5,
  indoorPm25ReductionPct: 0,
  effectiveAirChangesPerHour: 1.5,
  timeToCleanHalfConcentrationMins: 27.7,
  avoidedDailyPm25Grams: 0,
  avoidedDailyPm10Grams: 0,
  avoidedDailyCo2eKg: 0,
  projectedGrapStage: 'STAGE_IV',
  narrativeSummary: 'No interventions active. Baseline indoor exposure reflects ambient unsealed infiltration.',

  setPurifierCadr: (cadr: number) => {
    set({ purifierCadrM3H: Math.max(0, cadr) });
    get().recalculateSimulation();
  },

  setCorsiRosenthalCount: (count: number) => {
    set({ corsiRosenthalCount: Math.max(0, Math.min(5, count)) });
    get().recalculateSimulation();
  },

  setWindowSealingApplied: (applied: boolean) => {
    set({ windowSealingApplied: applied });
    get().recalculateSimulation();
  },

  setTransitKmShift: (km: number) => {
    set({ transitKmShift: Math.max(0, km) });
    get().recalculateSimulation();
  },

  setTransitShiftMode: (mode) => {
    set({ transitShiftMode: mode });
    get().recalculateSimulation();
  },

  setBaselineTransitMode: (mode) => {
    set({ baselineTransitMode: mode });
    get().recalculateSimulation();
  },

  setInductionCookingShift: (shifted: boolean) => {
    set({ inductionCookingShift: shifted });
    get().recalculateSimulation();
  },

  setRoadDustMistingActive: (active: boolean) => {
    set({ roadDustMistingActive: active });
    get().recalculateSimulation();
  },

  setOddEvenCompliance: (active: boolean) => {
    set({ oddEvenCompliance: active });
    get().recalculateSimulation();
  },

  setCleanNightShelterHeating: (active: boolean) => {
    set({ cleanNightShelterHeating: active });
    get().recalculateSimulation();
  },

  recalculateSimulation: (ambientPm25Param?: number, roomVolumeParam?: number) => {
    const state = get();
    const ambientPm25 = ambientPm25Param ?? state.currentReadings?.pm25 ?? 350;
    const roomVolume = roomVolumeParam ?? state.profile?.housing?.roomVolumeM3 ?? DEFAULT_ROOM_VOLUME;

    // 1. Baseline Indoor Aerosol Physics
    const baselinePhysics = IndoorAerosolPhysics.calculateEquilibrium({
      outdoorPm25UgM3: ambientPm25,
      roomVolumeM3: roomVolume,
      airExchangeRatePerHr: 1.5,
      penetrationFactor: 0.85,
      purifierCadrM3H: 0,
    });

    // 2. Simulated Indoor Aerosol Physics with interventions
    const corsiCadr = state.corsiRosenthalCount * IndoorAerosolPhysics.CORSI_ROSENTHAL_CADR_M3_H;
    const totalCadr = state.purifierCadrM3H + corsiCadr;
    const airExchangeRate = state.windowSealingApplied ? 0.6 : 1.5;
    const penetrationFactor = state.windowSealingApplied ? 0.35 : 0.85;

    const simulatedPhysics = IndoorAerosolPhysics.calculateEquilibrium({
      outdoorPm25UgM3: ambientPm25,
      roomVolumeM3: roomVolume,
      airExchangeRatePerHr: airExchangeRate,
      penetrationFactor,
      purifierCadrM3H: totalCadr,
    });

    // 3. Avoided Transit & Cooking Emissions
    let totalPm25Grams = 0;
    let totalPm10Grams = 0;
    let totalCo2eKg = 0;

    if (state.transitKmShift > 0) {
      const transitRes = CommunityAvoidedEmissionsCalculator.calculateTransitShift(
        state.baselineTransitMode,
        state.transitKmShift,
        state.transitShiftMode
      );
      totalPm25Grams += transitRes.avoidedPm25Grams;
      totalPm10Grams += transitRes.avoidedPm10Grams;
      totalCo2eKg += transitRes.avoidedCo2eKg;
    }

    if (state.inductionCookingShift) {
      totalPm25Grams += 3 * 6.2;
      totalPm10Grams += 3 * 9.8;
      totalCo2eKg += 3 * 0.87;
    }

    if (state.cleanNightShelterHeating) {
      totalPm25Grams += 85.0;
      totalPm10Grams += 142.0;
      totalCo2eKg += 14.8;
    }

    // 4. Projected GRAP stage based on simulated indoor exposure
    const simulatedAqi = Math.round(simulatedPhysics.equilibriumIndoorPm25UgM3 * 1.1);
    const projectedGrap = GrapStageClassifier.classifyStage(simulatedAqi).stage;

    const narrative = `Combined interventions cut indoor PM2.5 from ${baselinePhysics.equilibriumIndoorPm25UgM3} to ${simulatedPhysics.equilibriumIndoorPm25UgM3} µg/m³ (${simulatedPhysics.percentageReduction}% reduction). Community actions avoid ${totalPm25Grams.toFixed(1)}g PM2.5 and ${totalCo2eKg.toFixed(1)}kg CO2e daily.`;

    set({
      indoorPm25Baseline: baselinePhysics.equilibriumIndoorPm25UgM3,
      indoorPm25Simulated: simulatedPhysics.equilibriumIndoorPm25UgM3,
      indoorPm25ReductionPct: simulatedPhysics.percentageReduction,
      effectiveAirChangesPerHour: simulatedPhysics.effectiveAirChangesPerHour,
      timeToCleanHalfConcentrationMins: simulatedPhysics.timeToReachHalfConcentrationMins,
      avoidedDailyPm25Grams: Number(totalPm25Grams.toFixed(2)),
      avoidedDailyPm10Grams: Number(totalPm10Grams.toFixed(2)),
      avoidedDailyCo2eKg: Number(totalCo2eKg.toFixed(2)),
      projectedGrapStage: projectedGrap,
      narrativeSummary: narrative,
    });
  },

  resetSimulation: () => {
    set({
      purifierCadrM3H: DEFAULT_CADR,
      corsiRosenthalCount: DEFAULT_CORSI,
      windowSealingApplied: false,
      transitKmShift: 0,
      transitShiftMode: 'delhi_metro',
      baselineTransitMode: 'solo_petrol_car',
      inductionCookingShift: false,
      roadDustMistingActive: false,
      oddEvenCompliance: false,
      cleanNightShelterHeating: false,
    });
    get().recalculateSimulation();
  },
});
