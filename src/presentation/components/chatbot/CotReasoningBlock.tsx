'use client';

import React, { useState, useEffect } from 'react';
import {
  BrainCircuit,
  ChevronDown,
  ChevronUp,
  Waves,
  ShieldAlert,
  Scale,
  Calculator,
  Loader2,
  Sparkles,
} from 'lucide-react';

export interface CotReasoningBlockProps {
  steps: string[];
  isLiveStreaming?: boolean;
  defaultExpanded?: boolean;
  className?: string;
}

type CotCategory = 'aerosol' | 'vulnerability' | 'tradeoff' | 'math' | 'general';

interface StepClassification {
  category: CotCategory;
  label: string;
  icon: React.ReactNode;
  badgeClass: string;
}

function classifyCotStep(stepText: string, index: number): StepClassification {
  const lower = stepText.toLowerCase();

  if (
    lower.includes('aerosol') ||
    lower.includes('inversion') ||
    lower.includes('mixing') ||
    lower.includes('dispersion') ||
    lower.includes('boundary') ||
    lower.includes('wind') ||
    lower.includes('meteorolog')
  ) {
    return {
      category: 'aerosol',
      label: '1. Atmospheric Aerosol Dynamics',
      icon: <Waves className="w-3.5 h-3.5" />,
      badgeClass: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
    };
  }

  if (
    lower.includes('vulnerab') ||
    lower.includes('infant') ||
    lower.includes('child') ||
    lower.includes('senior') ||
    lower.includes('asthma') ||
    lower.includes('cardiac') ||
    lower.includes('copd') ||
    lower.includes('airway') ||
    lower.includes('risk')
  ) {
    return {
      category: 'vulnerability',
      label: '2. Vulnerability Weighting',
      icon: <ShieldAlert className="w-3.5 h-3.5" />,
      badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    };
  }

  if (
    lower.includes('cost') ||
    lower.includes('tradeoff') ||
    lower.includes('diy') ||
    lower.includes('corsi') ||
    lower.includes('weatherstrip') ||
    lower.includes('pragmatic') ||
    lower.includes('hack') ||
    lower.includes('alternative') ||
    lower.includes('filter')
  ) {
    return {
      category: 'tradeoff',
      label: '3. Cost-to-Impact Tradeoff',
      icon: <Scale className="w-3.5 h-3.5" />,
      badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    };
  }

  if (
    lower.includes('delta') ||
    lower.includes('dose') ||
    lower.includes('math') ||
    lower.includes('ug') ||
    lower.includes('kg') ||
    lower.includes('formula') ||
    lower.includes('quantif') ||
    lower.includes('reduction') ||
    lower.includes('%')
  ) {
    return {
      category: 'math',
      label: '4. Quantified Delta Math',
      icon: <Calculator className="w-3.5 h-3.5" />,
      badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    };
  }

  return {
    category: 'general',
    label: `Reasoning Step ${index + 1}`,
    icon: <Sparkles className="w-3.5 h-3.5" />,
    badgeClass: 'bg-muted text-muted-foreground border-border',
  };
}

export const CotReasoningBlock: React.FC<CotReasoningBlockProps> = ({
  steps,
  isLiveStreaming = false,
  defaultExpanded = false,
  className = '',
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded || isLiveStreaming);

  useEffect(() => {
    if (isLiveStreaming) {
      setIsExpanded(true);
    }
  }, [isLiveStreaming, steps.length]);

  if (!steps || steps.length === 0) {
    return null;
  }

  return (
    <div
      className={`rounded-lg border border-border/80 bg-card/60 overflow-hidden text-xs transition-all duration-200 ${
        isLiveStreaming ? 'ring-1 ring-primary/40 shadow-sm' : ''
      } ${className}`}
    >
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        aria-controls="cot-steps-container"
        className="w-full flex items-center justify-between px-3 py-2 bg-muted/30 hover:bg-muted/50 text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 text-primary animate-pulse" />
          <span className="font-semibold tracking-tight text-foreground">
            Dr. Vayu Chain-of-Thought Reasoning
          </span>
          <span className="px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-mono text-[10px]">
            {steps.length} {steps.length === 1 ? 'step' : 'steps'}
          </span>
          {isLiveStreaming && (
            <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono animate-pulse">
              <Loader2 className="w-3 h-3 animate-spin" />
              Evaluating...
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-muted-foreground">
          <span className="text-[11px] font-medium hidden sm:inline">
            {isExpanded ? 'Collapse' : 'Expand'}
          </span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isExpanded && (
        <div
          id="cot-steps-container"
          role="region"
          aria-label="Chain-of-Thought Reasoning Steps"
          className="p-3 space-y-2.5 border-t border-border/50 bg-background/50"
        >
          <div className="relative border-l-2 border-primary/20 ml-2 pl-3 space-y-3">
            {steps.map((step, idx) => {
              const classification = classifyCotStep(step, idx);
              const isLast = idx === steps.length - 1;

              return (
                <div key={idx} className="relative group">
                  <div
                    className={`absolute -left-[19px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-background ${
                      isLast && isLiveStreaming ? 'bg-primary animate-ping' : 'bg-primary/70'
                    }`}
                  />
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-medium ${classification.badgeClass}`}
                    >
                      {classification.icon}
                      {classification.label}
                    </span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed pl-0.5 select-text">
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
