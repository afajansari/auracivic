import { StateCreator } from 'zustand';
import {
  ActivityCategory,
  ActivitySafetyRating,
  DiurnalTimeSlot,
  InhaledDoseResult,
  ProtectionTier,
} from '@/domain/routines/types';
import { InhalationDoseCalculator } from '@/domain/routines/InhalationDoseCalculator';
import { AgeCategory } from '@/domain/persona/types';
import type { RootStore } from './index';

export interface RoutineSubstitution {
  hour: number;
  originalActivity: ActivityCategory;
  substitutedActivity: ActivityCategory;
  recommendedProtection: ProtectionTier;
  reason: string;
  isEnabled: boolean;
}

export interface SafeOutdoorWindow {
  startHour: number;
  endHour: number;
  safetyRating: ActivitySafetyRating;
  reason: string;
}

export interface RoutinePlannerState {
  selectedTimelineHour: number;
  routineActivities: DiurnalTimeSlot[];
  substitutions: Record<number, RoutineSubstitution>;
  safeOutdoorWindows: SafeOutdoorWindow[];
  baselineExposureDose: InhaledDoseResult;
  optimizedExposureDose: InhaledDoseResult;
  avoidedDoseDeltaUg: number;
  avoidedDoseDeltaPct: number;
  equivalentCigarettesAvoided: number;
}

export interface RoutinePlannerActions {
  setSelectedTimelineHour: (hour: number) => void;
  updateActivitySlot: (hour: number, slotUpdates: Partial<DiurnalTimeSlot>) => void;
  toggleSubstitution: (hour: number, isEnabled: boolean) => void;
  applyAllSubstitutions: () => void;
  recalculateDoses: (
    ambientPm25: number,
    ageCategory?: AgeCategory,
    hasRespiratoryCondition?: boolean
  ) => void;
  resetRoutineToDefault: () => void;
}

export type RoutinePlannerSlice = RoutinePlannerState & RoutinePlannerActions;

const createDefaultRoutine = (): DiurnalTimeSlot[] => {
  return Array.from({ length: 24 }, (_, hour) => {
    if (hour >= 0 && hour <= 5) {
      return {
        hour,
        activityCategory: 'indoor_rest',
        exertion: 'rest',
        protection: 'none',
        microenvironment: 'indoor_home',
        durationHours: 1,
      };
    }
    if (hour === 6) {
      return {
        hour,
        activityCategory: 'outdoor_exercise',
        exertion: 'vigorous_exercise',
        protection: 'none',
        microenvironment: 'outdoor',
        durationHours: 1,
      };
    }
    if (hour === 7) {
      return {
        hour,
        activityCategory: 'indoor_rest',
        exertion: 'sedentary',
        protection: 'none',
        microenvironment: 'indoor_home',
        durationHours: 1,
      };
    }
    if (hour === 8 || hour === 9) {
      return {
        hour,
        activityCategory: 'outdoor_commute',
        exertion: 'sedentary',
        protection: 'surgical_3ply',
        microenvironment: 'transit_vehicle',
        durationHours: 1,
      };
    }
    if (hour >= 10 && hour <= 16) {
      return {
        hour,
        activityCategory: 'office_work',
        exertion: 'sedentary',
        protection: 'none',
        microenvironment: 'indoor_office',
        durationHours: 1,
      };
    }
    if (hour === 17) {
      return {
        hour,
        activityCategory: 'errand',
        exertion: 'light_walk',
        protection: 'none',
        microenvironment: 'outdoor',
        durationHours: 1,
      };
    }
    if (hour === 18 || hour === 19) {
      return {
        hour,
        activityCategory: 'outdoor_commute',
        exertion: 'sedentary',
        protection: 'surgical_3ply',
        microenvironment: 'transit_vehicle',
        durationHours: 1,
      };
    }
    return {
      hour,
      activityCategory: 'indoor_rest',
      exertion: 'sedentary',
      protection: 'none',
      microenvironment: 'indoor_home',
      durationHours: 1,
    };
  });
};

const DEFAULT_SUBSTITUTIONS: Record<number, RoutineSubstitution> = {
  6: {
    hour: 6,
    originalActivity: 'outdoor_exercise',
    substitutedActivity: 'indoor_rest',
    recommendedProtection: 'kn95',
    reason: 'Severe nocturnal inversion trap (mixing height < 100m). Shift morning run to indoor yoga.',
    isEnabled: true,
  },
  17: {
    hour: 17,
    originalActivity: 'errand',
    substitutedActivity: 'errand',
    recommendedProtection: 'n95_ffp2',
    reason: 'Evening rush hour particulate spike. Upgrade protection to N95.',
    isEnabled: true,
  },
};

const DEFAULT_SAFE_WINDOWS: SafeOutdoorWindow[] = [
  {
    startHour: 12,
    endHour: 15,
    safetyRating: 'optimal',
    reason: 'Peak convective solar mixing height (1,200m–1,400m). Optimum window for ventilation and outdoor errands.',
  },
  {
    startHour: 6,
    endHour: 9,
    safetyRating: 'hazardous',
    reason: 'Dense surface radiation inversion trap. High risk for strenuous exertion.',
  },
];

const calculateCumulativeDose = (
  slots: DiurnalTimeSlot[],
  ambientPm25: number,
  ageCategory: AgeCategory = 'adult',
  hasRespiratory: boolean = false
): InhaledDoseResult => {
  let unmitigatedTotal = 0;
  let actualTotal = 0;

  for (const slot of slots) {
    const ambientForSlot =
      slot.microenvironment === 'outdoor'
        ? ambientPm25
        : slot.microenvironment === 'transit_vehicle'
        ? ambientPm25 * 0.8
        : ambientPm25 * 0.55;

    const res = InhalationDoseCalculator.calculateDose({
      ambientPm25UgM3: ambientForSlot,
      durationHours: slot.durationHours,
      exertion: slot.exertion,
      protection: slot.protection,
      ageCategory,
      hasRespiratoryCondition: hasRespiratory,
    });

    unmitigatedTotal += res.unmitigatedDoseUg;
    actualTotal += res.actualInhaledDoseUg;
  }

  const avoided = Math.max(0, unmitigatedTotal - actualTotal);
  const efficiency = unmitigatedTotal > 0 ? (avoided / unmitigatedTotal) * 100 : 0;
  const cigs = actualTotal / InhalationDoseCalculator.CIGARETTE_EQUIVALENCE_UG;

  let healthImpactLevel: 'minimal' | 'moderate' | 'high' | 'severe' = 'moderate';
  if (actualTotal > 800) healthImpactLevel = 'severe';
  else if (actualTotal > 400) healthImpactLevel = 'high';
  else if (actualTotal < 150) healthImpactLevel = 'minimal';

  return {
    unmitigatedDoseUg: Number(unmitigatedTotal.toFixed(1)),
    actualInhaledDoseUg: Number(actualTotal.toFixed(1)),
    avoidedDoseUg: Number(avoided.toFixed(1)),
    protectionEfficiencyPct: Number(efficiency.toFixed(1)),
    equivalentCigarettes: Number(cigs.toFixed(2)),
    healthImpactLevel,
  };
};

export const createRoutinePlannerSlice: StateCreator<
  RootStore,
  [],
  [],
  RoutinePlannerSlice
> = (set, get) => {
  const defaultRoutine = createDefaultRoutine();
  const baselineDose = calculateCumulativeDose(defaultRoutine, 350);

  return {
    selectedTimelineHour: 7,
    routineActivities: defaultRoutine,
    substitutions: DEFAULT_SUBSTITUTIONS,
    safeOutdoorWindows: DEFAULT_SAFE_WINDOWS,
    baselineExposureDose: baselineDose,
    optimizedExposureDose: baselineDose,
    avoidedDoseDeltaUg: 0,
    avoidedDoseDeltaPct: 0,
    equivalentCigarettesAvoided: 0,

    setSelectedTimelineHour: (hour: number) => {
      set({ selectedTimelineHour: Math.max(0, Math.min(23, Math.floor(hour))) });
    },

    updateActivitySlot: (hour: number, slotUpdates: Partial<DiurnalTimeSlot>) => {
      set((state) => {
        const updated = state.routineActivities.map((slot) =>
          slot.hour === hour ? { ...slot, ...slotUpdates } : slot
        );
        return { routineActivities: updated };
      });
      get().recalculateDoses(350);
    },

    toggleSubstitution: (hour: number, isEnabled: boolean) => {
      set((state) => {
        const currentSub = state.substitutions[hour];
        if (!currentSub) return state;

        const updatedSub = { ...currentSub, isEnabled };
        const updatedSubs = { ...state.substitutions, [hour]: updatedSub };

        const updatedRoutine = state.routineActivities.map((slot) => {
          if (slot.hour !== hour) return slot;
          if (isEnabled) {
            return {
              ...slot,
              activityCategory: updatedSub.substitutedActivity,
              protection: updatedSub.recommendedProtection,
              microenvironment:
                updatedSub.substitutedActivity === 'indoor_rest'
                  ? ('indoor_home' as const)
                  : slot.microenvironment,
            };
          }
          return {
            ...slot,
            activityCategory: updatedSub.originalActivity,
            protection: 'none' as const,
          };
        });

        return {
          substitutions: updatedSubs,
          routineActivities: updatedRoutine,
        };
      });
      get().recalculateDoses(350);
    },

    applyAllSubstitutions: () => {
      const subs = get().substitutions;
      set((state) => {
        const updatedRoutine = state.routineActivities.map((slot) => {
          const sub = subs[slot.hour];
          if (!sub) return slot;
          return {
            ...slot,
            activityCategory: sub.substitutedActivity,
            protection: sub.recommendedProtection,
            microenvironment:
              sub.substitutedActivity === 'indoor_rest'
                ? ('indoor_home' as const)
                : slot.microenvironment,
          };
        });
        return { routineActivities: updatedRoutine };
      });
      get().recalculateDoses(350);
    },

    recalculateDoses: (ambientPm25, ageCategory, hasRespiratory) => {
      const routine = get().routineActivities;
      const optimizedDose = calculateCumulativeDose(routine, ambientPm25, ageCategory, hasRespiratory);
      const baselineDose = get().baselineExposureDose;

      const deltaUg = Math.max(0, baselineDose.actualInhaledDoseUg - optimizedDose.actualInhaledDoseUg);
      const deltaPct =
        baselineDose.actualInhaledDoseUg > 0
          ? Number(((deltaUg / baselineDose.actualInhaledDoseUg) * 100).toFixed(1))
          : 0;
      const avoidedCigs = Number(
        (deltaUg / InhalationDoseCalculator.CIGARETTE_EQUIVALENCE_UG).toFixed(2)
      );

      set({
        optimizedExposureDose: optimizedDose,
        avoidedDoseDeltaUg: Number(deltaUg.toFixed(1)),
        avoidedDoseDeltaPct: deltaPct,
        equivalentCigarettesAvoided: avoidedCigs,
      });
    },

    resetRoutineToDefault: () => {
      const defaultSlots = createDefaultRoutine();
      const baselineDose = calculateCumulativeDose(defaultSlots, 350);
      set({
        selectedTimelineHour: 7,
        routineActivities: defaultSlots,
        substitutions: DEFAULT_SUBSTITUTIONS,
        baselineExposureDose: baselineDose,
        optimizedExposureDose: baselineDose,
        avoidedDoseDeltaUg: 0,
        avoidedDoseDeltaPct: 0,
        equivalentCigarettesAvoided: 0,
      });
    },
  };
};
