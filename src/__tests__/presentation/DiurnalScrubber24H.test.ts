import { describe, it, expect, beforeEach } from 'vitest';
import { useRootStore } from '@/presentation/stores';
import { DiurnalInversionModel } from '@/domain/air-quality/DiurnalInversionModel';

describe('DiurnalScrubber24H & Store Integration', () => {
  beforeEach(() => {
    useRootStore.getState().resetRoutineToDefault();
    useRootStore.getState().resetTelemetry();
  });

  it('updates selectedTimelineHour and clamps to 0-23 in routinePlannerSlice', () => {
    const { setSelectedTimelineHour } = useRootStore.getState();

    setSelectedTimelineHour(8);
    expect(useRootStore.getState().selectedTimelineHour).toBe(8);

    setSelectedTimelineHour(23);
    expect(useRootStore.getState().selectedTimelineHour).toBe(23);

    setSelectedTimelineHour(30); // clamps to 23
    expect(useRootStore.getState().selectedTimelineHour).toBe(23);

    setSelectedTimelineHour(-5); // clamps to 0
    expect(useRootStore.getState().selectedTimelineHour).toBe(0);
  });

  it('updates selectedHour in telemetrySlice and computes active inversion height', () => {
    const { setSelectedHour } = useRootStore.getState();

    // 06:00 Morning Inversion Window
    setSelectedHour(6);
    expect(useRootStore.getState().selectedHour).toBe(6);
    expect(useRootStore.getState().inversionHeightMeters).toBeLessThanOrEqual(100);
    expect(useRootStore.getState().inversionTrappingActive).toBe(true);

    // 14:00 Convective Aeration Golden Window
    setSelectedHour(14);
    expect(useRootStore.getState().selectedHour).toBe(14);
    expect(useRootStore.getState().inversionHeightMeters).toBeGreaterThan(1200);
    expect(useRootStore.getState().inversionTrappingActive).toBe(false);
  });

  it('verifies safe outdoor windows configuration in routinePlannerSlice', () => {
    const safeWindows = useRootStore.getState().safeOutdoorWindows;
    const optimal = safeWindows.find((w) => w.safetyRating === 'optimal');
    expect(optimal).toBeDefined();
    expect(optimal?.startHour).toBe(12);
    expect(optimal?.endHour).toBe(15);

    const hazardous = safeWindows.find((w) => w.safetyRating === 'hazardous');
    expect(hazardous).toBeDefined();
    expect(hazardous?.startHour).toBe(6);
    expect(hazardous?.endHour).toBe(9);
  });

  it('asserts DiurnalInversionModel accurately generates danger and golden windows', () => {
    const danger = DiurnalInversionModel.getHazardousMorningWindow();
    expect(danger.startHour).toBe(5);
    expect(danger.endHour).toBe(9);

    const optimal = DiurnalInversionModel.getOptimalOutdoorWindow();
    expect(optimal.startHour).toBe(12);
    expect(optimal.endHour).toBe(15);
  });
});
