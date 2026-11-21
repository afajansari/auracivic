'use client';

import React, { useState } from 'react';
import { ShieldCheck, Layers, CheckCircle2, ArrowDown } from 'lucide-react';

export const WindowWeatherstripGuide: React.FC = () => {
  const [isSimulatedApplied, setIsSimulatedApplied] = useState(true);

  const baselineAch = 1.8; // drafty aluminum / wooden frames
  const sealedAch = 0.45; // EPDM sealed + door sweep
  const currentAch = isSimulatedApplied ? sealedAch : baselineAch;
  const reductionPct = Math.round(((baselineAch - currentAch) / baselineAch) * 100);

  const steps = [
    {
      title: '1. Sash Degreasing',
      desc: 'Clean sliding aluminum window contact channels with isopropyl alcohol or mild detergent.',
    },
    {
      title: '2. EPDM D-Profile Alignment',
      desc: 'Peel adhesive backing and apply 9mm × 6mm closed-cell EPDM foam strip along interior jamb rebate.',
    },
    {
      title: '3. Bottom Door Sweep',
      desc: 'Fasten a flexible 2-inch silicone draft stopper to the main entrance door bottom gap.',
    },
  ];

  return (
    <div className="p-4 sm:p-5 rounded-xl border border-border bg-card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            <span>EPDM Weatherstripping & Door Sweep Blueprint</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Blocks uncontrolled particulate infiltration through sliding window tolerances and door under-gaps.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-muted-foreground">Material Cost:</span>
          <div className="text-lg font-bold font-mono text-emerald-500">≈ ₹350 INR</div>
          <span className="text-[10px] text-muted-foreground">10m EPDM + Silicone Sweep</span>
        </div>
      </div>

      <div className="p-3.5 rounded-lg border border-border bg-background flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-primary" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">Infiltration Rate: {currentAch} ACH</div>
            <div className="text-xs text-muted-foreground">
              {isSimulatedApplied ? 'Sealed envelope: 75% reduction in smog leakage' : 'Drafty envelope: Rapid particulate penetration'}
            </div>
          </div>
        </div>

        <button
          type="button"
          tabIndex={0}
          onClick={() => setIsSimulatedApplied(!isSimulatedApplied)}
          className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            isSimulatedApplied
              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
              : 'border-border bg-card text-foreground'
          }`}
        >
          {isSimulatedApplied ? '✓ Weatherstripping Applied' : 'Simulate Sealing'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {steps.map((step) => (
          <div key={step.title} className="p-3 rounded-lg border border-border bg-background space-y-1">
            <div className="text-xs font-semibold text-foreground">{step.title}</div>
            <div className="text-xs text-muted-foreground leading-relaxed">{step.desc}</div>
          </div>
        ))}
      </div>

      <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between text-xs text-emerald-500">
        <span>Particulate Infiltration Barrier Efficiency</span>
        <span className="font-mono font-bold">-{reductionPct}% Particulate Ingress</span>
      </div>
    </div>
  );
};
