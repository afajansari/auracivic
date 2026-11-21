'use client';

import React, { useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';

export interface RecommendationChecklistProps {
  steps: string[];
}

export const RecommendationChecklist: React.FC<RecommendationChecklistProps> = ({ steps }) => {
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  return (
    <div className="space-y-1.5 bg-background/50 p-3 rounded-lg border border-border/50">
      <div className="flex items-center justify-between text-xs font-semibold text-foreground mb-1">
        <span>Actionable Protocol:</span>
        <span className="font-mono text-[11px] text-muted-foreground">
          {completedSteps.size}/{steps.length} Completed
        </span>
      </div>
      <ul className="space-y-1.5">
        {steps.map((step, idx) => {
          const isChecked = completedSteps.has(idx);
          return (
            <li
              key={idx}
              onClick={() => toggleStep(idx)}
              className={`flex items-start gap-2.5 text-xs cursor-pointer select-none p-1.5 rounded-md transition-colors hover:bg-muted/40 ${
                isChecked ? 'text-muted-foreground line-through opacity-75' : 'text-foreground'
              }`}
            >
              <button
                type="button"
                aria-label={`Toggle step ${idx + 1}`}
                className="mt-0.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded"
              >
                {isChecked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-muted-foreground shrink-0" />
                )}
              </button>
              <span className="leading-snug">{step}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
