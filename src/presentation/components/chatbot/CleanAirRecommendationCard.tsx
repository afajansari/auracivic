'use client';

import React, { useState } from 'react';
import { CleanAirRecommendation } from '@/presentation/stores/assistantChatSlice';
import { Calendar, Clock, Wrench, Leaf, HeartHandshake, AlertTriangle, Flame, Sparkles, HelpCircle, PlusCircle, Check } from 'lucide-react';
import { RecommendationImpactGrid } from './RecommendationImpactGrid';
import { RecommendationChecklist } from './RecommendationChecklist';

export interface CleanAirRecommendationCardProps {
  recommendation: CleanAirRecommendation;
  onApplyRoutine?: (rec: CleanAirRecommendation) => void;
  className?: string;
}

const CATEGORY_CONFIG: Record<
  CleanAirRecommendation['category'],
  { label: string; icon: React.ReactNode; badgeClass: string }
> = {
  daily_routine: {
    label: 'Daily Routine Optimization',
    icon: <Calendar className="w-3.5 h-3.5" />,
    badgeClass: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
  },
  indoor_iaq_hack: {
    label: 'Indoor IAQ DIY Hack',
    icon: <Wrench className="w-3.5 h-3.5" />,
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  },
  sustainable_alternative: {
    label: 'Sustainable Alternative',
    icon: <Leaf className="w-3.5 h-3.5" />,
    badgeClass: 'bg-teal-500/10 text-teal-400 border-teal-500/30',
  },
  vulnerable_care: {
    label: 'Vulnerable Member Care',
    icon: <HeartHandshake className="w-3.5 h-3.5" />,
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  },
};

const URGENCY_CONFIG: Record<
  CleanAirRecommendation['actionUrgency'],
  { label: string; icon: React.ReactNode; badgeClass: string }
> = {
  immediate: {
    label: 'Immediate Action Required',
    icon: <Flame className="w-3.5 h-3.5" />,
    badgeClass: 'bg-red-500/15 text-red-400 border-red-500/40 animate-pulse',
  },
  planned_routine: {
    label: 'Planned Habit Shift',
    icon: <Clock className="w-3.5 h-3.5" />,
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  },
  emergency_curb: {
    label: 'Emergency Statutory Curb',
    icon: <AlertTriangle className="w-3.5 h-3.5" />,
    badgeClass: 'bg-purple-500/15 text-purple-400 border-purple-500/40',
  },
};

export const CleanAirRecommendationCard: React.FC<CleanAirRecommendationCardProps> = ({
  recommendation,
  onApplyRoutine,
  className = '',
}) => {
  const [isSaved, setIsSaved] = useState(false);

  const handleApply = () => {
    setIsSaved(true);
    if (onApplyRoutine) {
      onApplyRoutine(recommendation);
    }
  };

  const category = CATEGORY_CONFIG[recommendation.category] ?? CATEGORY_CONFIG.daily_routine;
  const urgency = URGENCY_CONFIG[recommendation.actionUrgency] ?? URGENCY_CONFIG.planned_routine;
  const isHighUrgency = recommendation.actionUrgency === 'immediate' || recommendation.actionUrgency === 'emergency_curb';

  return (
    <div
      className={`rounded-xl border bg-card text-card-foreground p-4 shadow-md space-y-3.5 transition-all duration-200 ${
        isHighUrgency ? 'border-amber-500/40 shadow-amber-500/5 ring-1 ring-amber-500/20' : 'border-border'
      } ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-medium ${category.badgeClass}`}>
            {category.icon}
            {category.label}
          </span>
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${urgency.badgeClass}`}>
            {urgency.icon}
            {urgency.label}
          </span>
        </div>

        {recommendation.targetTimeWindow && (
          <div className="flex items-center gap-1 text-xs font-mono text-muted-foreground bg-muted/40 px-2.5 py-0.5 rounded-md border border-border/50">
            <Clock className="w-3.5 h-3.5 text-primary" />
            <span>{recommendation.targetTimeWindow}</span>
          </div>
        )}
      </div>

      <h4 className="text-base font-bold tracking-tight text-foreground">{recommendation.title}</h4>

      {recommendation.actionSteps && recommendation.actionSteps.length > 0 && (
        <RecommendationChecklist steps={recommendation.actionSteps} />
      )}

      {recommendation.scientificRationale && (
        <div className="p-2.5 rounded-lg bg-primary/5 border border-primary/15 text-xs space-y-1">
          <div className="flex items-center gap-1.5 text-primary font-semibold">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Scientific Rationale</span>
          </div>
          <p className="text-muted-foreground leading-relaxed pl-5">{recommendation.scientificRationale}</p>
        </div>
      )}

      {recommendation.directImpact && <RecommendationImpactGrid directImpact={recommendation.directImpact} />}

      {recommendation.lowCostAlternativeHack && (
        <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 font-bold text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Low-Cost Community Hack: {recommendation.lowCostAlternativeHack.title}</span>
            </div>
            <p className="text-muted-foreground text-[11px]">
              Delivers {recommendation.lowCostAlternativeHack.effectivenessRatingPct}% filtration effectiveness of commercial hardware.
            </p>
          </div>
          <span className="font-mono font-bold text-emerald-400 text-sm">
            ₹{recommendation.lowCostAlternativeHack.estimatedCostInr} INR
          </span>
        </div>
      )}

      {onApplyRoutine && (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={handleApply}
            disabled={isSaved}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isSaved ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 cursor-default' : 'bg-primary text-primary-foreground hover:bg-primary/90'
            }`}
          >
            {isSaved ? (<><Check className="w-3.5 h-3.5" /><span>Saved to Itinerary</span></>) : (<><PlusCircle className="w-3.5 h-3.5" /><span>Apply to Daily Routine</span></>)}
          </button>
        </div>
      )}
    </div>
  );
};
