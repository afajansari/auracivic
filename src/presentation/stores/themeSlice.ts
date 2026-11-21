import { StateCreator } from 'zustand';
import { CpcbAqiCategory } from '@/domain/air-quality/types';
import type { RootStore } from './index';

export type AppThemeMode = 'dark' | 'light' | 'statutory-cpcb';
export type FontScale = 'sm' | 'md' | 'lg' | 'xl';

export interface ThemeState {
  themeMode: AppThemeMode;
  resolvedTheme: AppThemeMode;
  highContrast: boolean;
  fontScaling: FontScale;
  activeAqiCategory: CpcbAqiCategory;
}

export interface ThemeActions {
  setThemeMode: (mode: AppThemeMode) => void;
  setHighContrast: (enabled: boolean) => void;
  setFontScaling: (scale: FontScale) => void;
  syncAqiCategory: (category: CpcbAqiCategory) => void;
  toggleTheme: () => void;
}

export type ThemeSlice = ThemeState & ThemeActions;

export const createThemeSlice: StateCreator<
  RootStore,
  [],
  [],
  ThemeSlice
> = (set, get) => ({
  themeMode: 'dark',
  resolvedTheme: 'dark',
  highContrast: false,
  fontScaling: 'md',
  activeAqiCategory: 'Severe',

  setThemeMode: (mode: AppThemeMode) => {
    set({ themeMode: mode, resolvedTheme: mode });
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.classList.remove('theme-dark', 'theme-light', 'theme-statutory-cpcb', 'dark');

      if (mode === 'dark') {
        root.classList.add('dark', 'theme-dark');
      } else if (mode === 'light') {
        root.classList.add('theme-light');
      } else if (mode === 'statutory-cpcb') {
        root.classList.add('dark', 'theme-statutory-cpcb');
        root.setAttribute('data-cpcb-category', get().activeAqiCategory);
      }
    }
  },

  setHighContrast: (enabled: boolean) => {
    set({ highContrast: enabled });
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (enabled) {
        root.classList.add('high-contrast');
      } else {
        root.classList.remove('high-contrast');
      }
    }
  },

  setFontScaling: (scale: FontScale) => {
    set({ fontScaling: scale });
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.setAttribute('data-font-scale', scale);
    }
  },

  syncAqiCategory: (category: CpcbAqiCategory) => {
    set({ activeAqiCategory: category });
    if (typeof document !== 'undefined' && get().themeMode === 'statutory-cpcb') {
      document.documentElement.setAttribute('data-cpcb-category', category);
    }
  },

  toggleTheme: () => {
    const current = get().themeMode;
    const next: AppThemeMode =
      current === 'dark' ? 'light' : current === 'light' ? 'statutory-cpcb' : 'dark';
    get().setThemeMode(next);
  },
});
