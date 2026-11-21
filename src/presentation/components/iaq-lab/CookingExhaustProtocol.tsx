'use client';

import React, { useState } from 'react';
import { Flame, Zap, Wind, CheckCircle2, Clock } from 'lucide-react';

export const CookingExhaustProtocol: React.FC = () => {
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({
    0: true,
    1: false,
    2: false,
    3: false,
  });

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const steps = [
    {
      title: '2-Minute Pre-Exhaust Activation',
      desc: 'Turn chimney or exhaust fan to maximum velocity 2 minutes prior to igniting pans to establish directional negative draft.',
    },
    {
      title: 'Dedicated Balcony Make-up Air Gap',
      desc: 'Crack the utility/balcony window 2 inches while keeping interior kitchen doors strictly shut to prevent back-drafting into living rooms.',
    },
    {
      title: 'Induction Cooking & Fitted Simmer Lids',
      desc: 'Switch to magnetic induction to eliminate combustion NOx and keep tight lids on hot oil splatters.',
    },
    {
      title: '15-Minute Post-Cooking Exhaust Purge',
      desc: 'Maintain exhaust ventilation for 15 minutes post-cooking to extract lingering ultrafine volatile organic compounds and acrolein.',
    },
  ];

  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const containmentPct = Math.round((completedCount / steps.length) * 100);

  return (
    <div className="p-4 sm:p-5 rounded-xl border border-border bg-card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <span>High-Heat Kitchen Oil Fume Containment Protocol</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Mustard oil and ghee deep-frying emit &gt;800 µg/m³ ultrafine particulate plumes into indoor breathing zones.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-muted-foreground">Fume Containment:</span>
          <div className="text-lg font-bold font-mono text-emerald-500">{containmentPct}% Trapped</div>
        </div>
      </div>

      <div className="p-3.5 rounded-lg border border-border bg-background space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Zap className="w-4 h-4 text-emerald-500" />
          <span>Induction vs Gas Emission Comparison</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500">
            <div className="font-semibold">LPG Gas / Open Burner</div>
            <div className="text-[11px] mt-0.5 font-mono">NOx: 180 ppb · PM2.5: 850 µg/m³</div>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
            <div className="font-semibold">Electric Induction Cooktop</div>
            <div className="text-[11px] mt-0.5 font-mono">NOx: 0 ppb · PM2.5: 120 µg/m³ (-85%)</div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {steps.map((step, idx) => {
          const isDone = Boolean(completedSteps[idx]);
          return (
            <button
              key={step.title}
              type="button"
              tabIndex={0}
              onClick={() => toggleStep(idx)}
              className={`w-full min-h-[50px] p-3 rounded-lg border text-left transition-all flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isDone ? 'border-primary/50 bg-primary/5' : 'border-border bg-background hover:border-border/80'
              }`}
            >
              <div
                className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center shrink-0 ${
                  isDone ? 'bg-primary border-primary text-primary-foreground' : 'border-border bg-card'
                }`}
              >
                {isDone && <CheckCircle2 className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <div className="text-xs font-semibold text-foreground">{step.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{step.desc}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
