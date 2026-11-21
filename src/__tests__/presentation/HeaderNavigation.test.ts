import { describe, it, expect, beforeEach } from 'vitest';
import { useRootStore } from '@/presentation/stores';

describe('HeaderNavigation & Presentation Theming Invariants', () => {
  beforeEach(() => {
    // Reset theme state before each test
    useRootStore.getState().setThemeMode('dark');
    useRootStore.getState().setHighContrast(false);
    useRootStore.getState().setFontScaling('md');
  });

  it('cycles through theme modes: dark -> light -> statutory-cpcb -> dark', () => {
    const store = useRootStore.getState();
    expect(store.themeMode).toBe('dark');

    store.toggleTheme();
    expect(useRootStore.getState().themeMode).toBe('light');

    useRootStore.getState().toggleTheme();
    expect(useRootStore.getState().themeMode).toBe('statutory-cpcb');

    useRootStore.getState().toggleTheme();
    expect(useRootStore.getState().themeMode).toBe('dark');
  });

  it('toggles high contrast mode accessibility state', () => {
    expect(useRootStore.getState().highContrast).toBe(false);

    useRootStore.getState().setHighContrast(true);
    expect(useRootStore.getState().highContrast).toBe(true);

    useRootStore.getState().setHighContrast(false);
    expect(useRootStore.getState().highContrast).toBe(false);
  });

  it('updates font scaling scale among supported scales', () => {
    expect(useRootStore.getState().fontScaling).toBe('md');

    useRootStore.getState().setFontScaling('lg');
    expect(useRootStore.getState().fontScaling).toBe('lg');

    useRootStore.getState().setFontScaling('xl');
    expect(useRootStore.getState().fontScaling).toBe('xl');

    useRootStore.getState().setFontScaling('sm');
    expect(useRootStore.getState().fontScaling).toBe('sm');
  });

  it('maintains active station synchronization with telemetry slice', () => {
    const store = useRootStore.getState();
    expect(store.stations).toHaveLength(17);

    // Switch active station to Anand Vihar
    store.setActiveStation('DL-DPCC-001');
    expect(useRootStore.getState().activeStationId).toBe('DL-DPCC-001');
    expect(useRootStore.getState().currentReadings.pm25).toBe(420);

    // Switch active station to Lodhi Road
    store.setActiveStation('DL-IMD-001');
    expect(useRootStore.getState().activeStationId).toBe('DL-IMD-001');
    expect(useRootStore.getState().currentReadings.pm25).toBe(240);
  });
});
