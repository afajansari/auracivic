'use client';

import React from 'react';
import { Baby, Footprints, Wrench, Scale, Sparkles } from 'lucide-react';

export interface PromptChipsProps {
  onSelectPrompt: (prompt: string) => void;
  disabled?: boolean;
  className?: string;
}

interface PromptPreset {
  text: string;
  shortLabel: string;
  icon: React.ReactNode;
  categoryBadge: string;
}

const CANONICAL_PROMPTS: PromptPreset[] = [
  {
    text: 'How to protect my 18-month infant during peak smog?',
    shortLabel: '18-Month Infant Smog Care',
    icon: <Baby className="w-3.5 h-3.5 text-rose-400" />,
    categoryBadge: 'Pediatric Care',
  },
  {
    text: 'Is 7 AM safe for a walk in Anand Vihar?',
    shortLabel: '7 AM Anand Vihar Walk Safety',
    icon: <Footprints className="w-3.5 h-3.5 text-amber-400" />,
    categoryBadge: 'Hotspot Exposure',
  },
  {
    text: 'How do I build a Corsi-Rosenthal box under ₹4,000?',
    shortLabel: 'DIY Box Filter under ₹4,000',
    icon: <Wrench className="w-3.5 h-3.5 text-emerald-400" />,
    categoryBadge: 'Indoor DIY Hack',
  },
  {
    text: 'What are my legal obligations under CAQM GRAP Stage IV?',
    shortLabel: 'GRAP Stage IV Citizen Rules',
    icon: <Scale className="w-3.5 h-3.5 text-purple-400" />,
    categoryBadge: 'Statutory Directives',
  },
];

export const PromptChips: React.FC<PromptChipsProps> = ({
  onSelectPrompt,
  disabled = false,
  className = '',
}) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground px-1">
        <Sparkles className="w-3 h-3 text-primary" />
        <span>Suggested Air Quality Inquiries</span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 no-scrollbar scroll-smooth">
        {CANONICAL_PROMPTS.map((item, idx) => (
          <button
            key={idx}
            type="button"
            disabled={disabled}
            onClick={() => onSelectPrompt(item.text)}
            className="flex items-center gap-2 shrink-0 px-3 py-2 rounded-lg border border-border/70 bg-card hover:bg-accent hover:border-primary/40 text-foreground text-xs font-medium transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <span className="p-1 rounded bg-muted/60 group-hover:bg-primary/10 transition-colors">
              {item.icon}
            </span>
            <div className="flex flex-col text-left">
              <span className="leading-tight group-hover:text-primary transition-colors">
                {item.shortLabel}
              </span>
              <span className="text-[10px] text-muted-foreground font-mono">
                {item.categoryBadge}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
