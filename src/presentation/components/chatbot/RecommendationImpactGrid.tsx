'use client';

import React from 'react';
import { TrendingDown, Shield, Leaf, AlertTriangle } from 'lucide-react';
import { CleanAirRecommendation } from '@/presentation/stores/assistantChatSlice';

export interface RecommendationImpactGridProps {
  directImpact: CleanAirRecommendation['directImpact'];
}

export const RecommendationImpactGrid: React.FC<RecommendationImpactGridProps> = ({ directImpact }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
      <div className="bg-muted/30 border border-border/60 p-2 rounded-lg text-center space-y-0.5">
        <div className="text-[10px] text-muted-foreground uppercase font-medium flex items-center justify-center gap-1">
          <TrendingDown className="w-3 h-3 text-emerald-400" />
          <span>PM₂.₅ Reduction</span>
        </div>
        <div className="text-base font-bold font-mono tabular-nums text-emerald-400">
          -{directImpact.indoorPm25ReductionPct}%
        </div>
      </div>

      <div className="bg-muted/30 border border-border/60 p-2 rounded-lg text-center space-y-0.5">
        <div className="text-[10px] text-muted-foreground uppercase font-medium flex items-center justify-center gap-1">
          <Shield className="w-3 h-3 text-sky-400" />
          <span>Avoided Dose</span>
        </div>
        <div className="text-base font-bold font-mono tabular-nums text-sky-400">
          {directImpact.avoidedPersonalDoseUg} µg
        </div>
      </div>

      <div className="bg-muted/30 border border-border/60 p-2 rounded-lg text-center space-y-0.5">
        <div className="text-[10px] text-muted-foreground uppercase font-medium flex items-center justify-center gap-1">
          <Leaf className="w-3 h-3 text-teal-400" />
          <span>CO₂e Saved</span>
        </div>
        <div className="text-base font-bold font-mono tabular-nums text-teal-400">
          {directImpact.communityEmissionCutKgCo2e} kg
        </div>
      </div>

      <div className="bg-muted/30 border border-border/60 p-2 rounded-lg text-center space-y-0.5">
        <div className="text-[10px] text-muted-foreground uppercase font-medium flex items-center justify-center gap-1">
          <AlertTriangle className="w-3 h-3 text-amber-400" />
          <span>CAQM Alignment</span>
        </div>
        <div className="text-xs font-bold font-mono py-0.5 text-amber-400">
          {directImpact.statutoryGrapAlignment}
        </div>
      </div>
    </div>
  );
};
