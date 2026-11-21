'use client';

import React from 'react';
import { X, Check } from 'lucide-react';

interface WizardStepHeaderProps {
  currentStep: number;
  totalSteps: number;
  onClose: () => void;
}

const STEP_TITLES = ['Demographics', 'Housing', 'Commute', 'Assessment'];

export const WizardStepHeader: React.FC<WizardStepHeaderProps> = ({
  currentStep,
  totalSteps,
  onClose,
}) => {
  return (
    <div className="p-4 sm:p-5 border-b border-border bg-card/60">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 id="family-wizard-title" className="text-lg font-bold text-foreground">
            Personalized Family Air Profile
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Calibrate exposure models for your household&apos;s health and housing parameters.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Profile Wizard"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Wizard Steps Progress" className="grid grid-cols-4 gap-2">
        {Array.from({ length: totalSteps }).map((_, idx) => {
          const stepNum = idx + 1;
          const isDone = currentStep > stepNum;
          const isCurrent = currentStep === stepNum;
          return (
            <div key={stepNum} className="flex flex-col gap-1">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  isDone ? 'bg-primary' : isCurrent ? 'bg-primary/80 ring-2 ring-primary/30' : 'bg-muted'
                }`}
              />
              <span
                className={`text-[11px] font-medium truncate ${
                  isCurrent ? 'text-primary font-semibold' : isDone ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                {stepNum}. {STEP_TITLES[idx]}
              </span>
            </div>
          );
        })}
      </nav>
    </div>
  );
};
