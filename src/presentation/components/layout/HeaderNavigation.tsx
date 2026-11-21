'use client';

import React from 'react';
import { useRootStore } from '@/presentation/stores';
import { AppThemeMode, FontScale } from '@/presentation/stores/themeSlice';

export const HeaderNavigation: React.FC = () => {
  const themeMode = useRootStore((s) => s.themeMode);
  const toggleTheme = useRootStore((s) => s.toggleTheme);
  const highContrast = useRootStore((s) => s.highContrast);
  const setHighContrast = useRootStore((s) => s.setHighContrast);
  const fontScaling = useRootStore((s) => s.fontScaling);
  const setFontScaling = useRootStore((s) => s.setFontScaling);

  const cycleFontScaling = () => {
    const scales: FontScale[] = ['sm', 'md', 'lg', 'xl'];
    const nextIdx = (scales.indexOf(fontScaling) + 1) % scales.length;
    setFontScaling(scales[nextIdx]);
  };

  const themeLabelMap: Record<AppThemeMode, string> = {
    dark: 'Obsidian Dark',
    light: 'Warm Slate',
    'statutory-cpcb': 'Statutory CPCB Alert',
  };

  return (
    <header
      role="banner"
      className="sticky top-0 z-50 h-14 min-h-14 px-4 flex items-center justify-between border-b border-border bg-card/80 backdrop-blur-md select-none"
    >
      {/* Brand Identity */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold font-mono text-sm shadow-sm">
          AC
        </div>
        <div>
          <h1 className="font-sans font-bold text-sm tracking-tight text-foreground leading-none">
            AuraCivic
          </h1>
          <span className="text-[10px] text-muted-foreground font-medium hidden sm:inline">
            Delhi NCR Winter Smog & Clean Air Assistant
          </span>
        </div>
      </div>

      {/* Accessibility & Theme Controls */}
      <div className="flex items-center gap-2">
        {/* Font Scale Toggle */}
        <button
          type="button"
          onClick={cycleFontScaling}
          aria-label={`Cycle font size, current scale is ${fontScaling}`}
          className="min-h-[44px] min-w-[44px] px-2.5 py-1 text-xs font-mono font-semibold rounded-lg border border-border bg-secondary/50 hover:bg-secondary text-secondary-foreground transition-all duration-150 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          A<span className="text-[9px] uppercase ml-0.5">{fontScaling}</span>
        </button>

        {/* High Contrast Switch */}
        <button
          type="button"
          role="switch"
          aria-checked={highContrast}
          aria-label="Toggle high contrast accessibility mode"
          onClick={() => setHighContrast(!highContrast)}
          className={`min-h-[44px] min-w-[44px] px-2.5 py-1 text-xs font-medium rounded-lg border border-border transition-all duration-150 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
            highContrast
              ? 'bg-amber-500 text-black font-bold shadow'
              : 'bg-secondary/50 text-secondary-foreground hover:bg-secondary'
          }`}
        >
          HC
        </button>

        {/* Theme Mode Cycle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Cycle theme mode, current is ${themeLabelMap[themeMode]}`}
          className="min-h-[44px] px-3 py-1 text-xs font-medium rounded-lg border border-border bg-secondary/50 hover:bg-secondary text-secondary-foreground transition-all duration-150 flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              themeMode === 'statutory-cpcb'
                ? 'bg-red-500 animate-pulse'
                : themeMode === 'light'
                ? 'bg-amber-400'
                : 'bg-emerald-400'
            }`}
          />
          <span className="hidden md:inline font-mono text-[11px]">
            {themeLabelMap[themeMode]}
          </span>
        </button>
      </div>
    </header>
  );
};
