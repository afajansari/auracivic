'use client';

import React from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

interface WizardFooterProps {
  currentStep: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
  onSave: () => void;
}

export const WizardFooter: React.FC<WizardFooterProps> = ({
  currentStep,
  totalSteps,
  onPrev,
  onNext,
  onSave,
}) => {
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;

  return (
    <div className="p-4 sm:p-5 border-t border-border bg-card/60 flex items-center justify-between gap-3">
      <button
        type="button"
        disabled={isFirstStep}
        onClick={onPrev}
        className={`min-h-[44px] px-4 py-2 rounded-lg border text-sm font-medium flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          isFirstStep
            ? 'opacity-40 cursor-not-allowed border-border text-muted-foreground'
            : 'border-border bg-card text-foreground hover:bg-muted'
        }`}
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Previous</span>
      </button>

      {isLastStep ? (
        <button
          type="button"
          onClick={onSave}
          className="min-h-[44px] px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <Check className="w-4 h-4" />
          <span>Save & Apply Profile</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onNext}
          className="min-h-[44px] px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <span>Continue</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
