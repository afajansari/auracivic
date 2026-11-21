'use client';

import React from 'react';
import { HeaderNavigation } from '@/presentation/components/layout/HeaderNavigation';
import { StationStatusRibbon } from '@/presentation/components/layout/StationStatusRibbon';
import { DockedTelemetryHud } from '@/presentation/components/layout/DockedTelemetryHud';
import { HeroStudio } from '@/presentation/components/layout/HeroStudio';
import { DiurnalRoutineTimeline } from '@/presentation/components/timeline/DiurnalRoutineTimeline';
import { CivicToolsetTabs } from '@/presentation/components/layout/CivicToolsetTabs';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground antialiased selection:bg-primary/20 selection:text-primary">
      <HeaderNavigation />
      <StationStatusRibbon />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        <HeroStudio />
        <DockedTelemetryHud />
        <DiurnalRoutineTimeline />
        <CivicToolsetTabs />
      </main>

      <footer className="border-t border-border py-6 px-4 bg-card/60 text-center text-xs text-muted-foreground select-none">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>AuraCivic Delhi NCR Winter Smog Mitigation Platform</span>
          <span className="font-mono text-[11px]">
            Statutory CAQM GRAP Stage IV Compliance & CPCB NAQI Standards
          </span>
        </div>
      </footer>
    </div>
  );
}
