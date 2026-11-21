'use client';

import React from 'react';
import { useRootStore } from '@/presentation/stores';
import { CheckCircle2, ShieldCheck, ArrowRight, Activity, Cigarette } from 'lucide-react';

export const HourlyActivityList: React.FC = () => {
  const routineActivities = useRootStore((s) => s.routineActivities);
  const substitutions = useRootStore((s) => s.substitutions);
  const toggleSubstitution = useRootStore((s) => s.toggleSubstitution);
  const avoidedDoseUg = useRootStore((s) => s.avoidedDoseDeltaUg);
  const avoidedDosePct = useRootStore((s) => s.avoidedDoseDeltaPct);
  const avoidedCigs = useRootStore((s) => s.equivalentCigarettesAvoided);

  // Key actionable hours with recommended protective substitutions
  const activeHours = [6, 8, 13, 17, 21];

  return (
    <div className="p-4 rounded-xl border border-border bg-card space-y-4" role="region" aria-label="Hourly Routine Optimization">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            <span>Daily Routine Protective Interventions</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Toggle high-yield protective substitutions to avoid peak diurnal smog inhalation.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-muted px-3 py-1.5 rounded-lg text-xs font-mono">
          <div className="flex items-center gap-1.5 text-emerald-500 font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>-{avoidedDoseUg} µg ({avoidedDosePct}%)</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Cigarette className="w-3.5 h-3.5 text-amber-500" />
            <span>≈ -{avoidedCigs} cigs/day</span>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        {activeHours.map((hour) => {
          const slot = routineActivities.find((s) => s.hour === hour);
          const sub = substitutions[hour];
          if (!slot) return null;

          const isEnabled = sub ? sub.isEnabled : false;
          const label = hour === 6
            ? '06:00 Morning Exercise'
            : hour === 8
            ? '08:00 Rush Hour Commute'
            : hour === 13
            ? '13:00 Solar Convective Aeration'
            : hour === 17
            ? '17:00 Evening Errand & Shopping'
            : '21:00 Nighttime Heavy Truck Inversion';

          return (
            <div
              key={hour}
              className={`p-3 rounded-lg border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isEnabled ? 'border-primary/50 bg-primary/5' : 'border-border bg-background'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-foreground">{label}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-muted text-muted-foreground capitalize">
                    {slot.activityCategory.replace('_', ' ')}
                  </span>
                </div>
                {sub && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {sub.reason}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  tabIndex={0}
                  onClick={() => toggleSubstitution(hour, !isEnabled)}
                  className={`min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isEnabled
                      ? 'border-primary bg-primary text-primary-foreground font-semibold shadow-sm'
                      : 'border-border bg-card text-foreground hover:bg-muted'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isEnabled ? 'Protection Active' : 'Enable Swap'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
