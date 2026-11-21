import { create } from 'zustand';
import { devtools, persist, subscribeWithSelector } from 'zustand/middleware';
import { useEffect, useState } from 'react';

import {
  UserProfileSlice,
  createUserProfileSlice,
} from './userProfileSlice';
import {
  TelemetrySlice,
  createTelemetrySlice,
} from './telemetrySlice';
import {
  RoutinePlannerSlice,
  createRoutinePlannerSlice,
} from './routinePlannerSlice';
import {
  SimulationSlice,
  createSimulationSlice,
} from './simulationSlice';
import {
  AssistantChatSlice,
  createAssistantChatSlice,
} from './assistantChatSlice';
import {
  ThemeSlice,
  createThemeSlice,
} from './themeSlice';

export type RootStore = UserProfileSlice &
  TelemetrySlice &
  RoutinePlannerSlice &
  SimulationSlice &
  AssistantChatSlice &
  ThemeSlice;

export const useRootStore = create<RootStore>()(
  devtools(
    persist(
      subscribeWithSelector((...a) => ({
        ...createUserProfileSlice(...a),
        ...createTelemetrySlice(...a),
        ...createRoutinePlannerSlice(...a),
        ...createSimulationSlice(...a),
        ...createAssistantChatSlice(...a),
        ...createThemeSlice(...a),
      })),
      {
        name: 'auracivic-root-storage',
        partialize: (state) => ({
          profile: state.profile,
          location: state.location,
          themeMode: state.themeMode,
          highContrast: state.highContrast,
          fontScaling: state.fontScaling,
          activeStationId: state.activeStationId,
          purifierCadrM3H: state.purifierCadrM3H,
          corsiRosenthalCount: state.corsiRosenthalCount,
          windowSealingApplied: state.windowSealingApplied,
          transitKmShift: state.transitKmShift,
          transitShiftMode: state.transitShiftMode,
          inductionCookingShift: state.inductionCookingShift,
        }),
      }
    ),
    { name: 'AuraCivicRootStore' }
  )
);

// Granular Typed Selectors to guarantee zero unnecessary re-renders
export const useUserProfile = () => useRootStore((s) => s.profile);
export const useVulnerabilityReport = () => useRootStore((s) => s.vulnerabilityReport);
export const useActiveStationId = () => useRootStore((s) => s.activeStationId);
export const useTelemetryStations = () => useRootStore((s) => s.stations);
export const useCurrentReadings = () => useRootStore((s) => s.currentReadings);
export const useCurrentAqi = () => useRootStore((s) => s.aqiResult);
export const useDiurnalCurve = () => useRootStore((s) => s.diurnalCurve);
export const useSelectedHour = () => useRootStore((s) => s.selectedHour);
export const useInversionHeight = () => useRootStore((s) => s.inversionHeightMeters);
export const useOpticalVisibility = () => useRootStore((s) => s.opticalVisibility);
export const useGrapStage = () => useRootStore((s) => s.grapStage);
export const useRoutineActivities = () => useRootStore((s) => s.routineActivities);
export const useRoutineDoses = () =>
  useRootStore((s) => ({
    baseline: s.baselineExposureDose,
    optimized: s.optimizedExposureDose,
    deltaUg: s.avoidedDoseDeltaUg,
    deltaPct: s.avoidedDoseDeltaPct,
    cigsAvoided: s.equivalentCigarettesAvoided,
  }));
export const useSimulationState = () =>
  useRootStore((s) => ({
    cadr: s.purifierCadrM3H,
    corsiCount: s.corsiRosenthalCount,
    windowSealing: s.windowSealingApplied,
    transitKm: s.transitKmShift,
    transitMode: s.transitShiftMode,
    cookingShift: s.inductionCookingShift,
    roadDustMisting: s.roadDustMistingActive,
    oddEven: s.oddEvenCompliance,
    nightHeating: s.cleanNightShelterHeating,
  }));
export const useSimulationDeltas = () =>
  useRootStore((s) => ({
    baselinePm25: s.indoorPm25Baseline,
    simulatedPm25: s.indoorPm25Simulated,
    reductionPct: s.indoorPm25ReductionPct,
    airChangesPerHour: s.effectiveAirChangesPerHour,
    halfConcentrationMins: s.timeToCleanHalfConcentrationMins,
    avoidedPm25G: s.avoidedDailyPm25Grams,
    avoidedPm10G: s.avoidedDailyPm10Grams,
    avoidedCo2eKg: s.avoidedDailyCo2eKg,
    projectedGrap: s.projectedGrapStage,
    narrative: s.narrativeSummary,
  }));
export const useChatMessages = () => useRootStore((s) => s.messages);
export const useChatStreaming = () =>
  useRootStore((s) => ({
    isStreaming: s.isStreaming,
    tokenBuffer: s.streamingTokenBuffer,
    activeCot: s.activeCotSteps,
    activeRecs: s.activeRecommendations,
  }));
export const useTheme = () =>
  useRootStore((s) => ({
    themeMode: s.themeMode,
    highContrast: s.highContrast,
    fontScaling: s.fontScaling,
    activeAqiCategory: s.activeAqiCategory,
  }));

// SSR Hydration Hook for Next.js App Router
export function useHydratedStore<T>(selector: (state: RootStore) => T, fallback: T): T {
  const [hydrated, setHydrated] = useState(false);
  const selectedState = useRootStore(selector);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return hydrated ? selectedState : fallback;
}
