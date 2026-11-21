'use client';

import React, { useState } from 'react';
import { Shield, TrendingDown, Leaf, FileCheck, Sliders, AlertTriangle, ArrowRight } from 'lucide-react';
import { GrapStageClassifier } from '@/domain/air-quality/GrapStageClassifier';
import { RwaPledgeModal } from './RwaPledgeModal';

export interface CityCurbsState {
  oddEvenVehicularPct: number;
  cdDustMoratoriumPct: number;
  nightHeatingElectricPct: number;
  mistingCannonsCount: number;
  inductionCookingPct: number;
}

export interface AirshedImpactResult {
  avoidedPm25TonsPerDay: number;
  avoidedCo2eTonsPerDay: number;
  projectedAqiDrop: number;
  simulatedAqi: number;
  baselineStage: string;
  simulatedStage: string;
  isDeescalated: boolean;
}

export function calculateAirshedCurbsImpact(baselineAqi: number, curbs: CityCurbsState): AirshedImpactResult {
  const pm25Veh = curbs.oddEvenVehicularPct * 0.0495;
  const co2eVeh = curbs.oddEvenVehicularPct * 98.5;
  const pm25Cd = (curbs.cdDustMoratoriumPct / 100) * 8.5;
  const co2eCd = (curbs.cdDustMoratoriumPct / 100) * 450.0;
  const pm25Heat = (curbs.nightHeatingElectricPct / 100) * 6.38;
  const co2eHeat = (curbs.nightHeatingElectricPct / 100) * 480.0;
  const pm25Mist = curbs.mistingCannonsCount * 0.012;
  const co2eMist = -(curbs.mistingCannonsCount * 0.08);
  const pm25Cook = (curbs.inductionCookingPct / 100) * 14.88;
  const co2eCook = (curbs.inductionCookingPct / 100) * 2088.0;

  const totalPm25Tons = Number((pm25Veh + pm25Cd + pm25Heat + pm25Mist + pm25Cook).toFixed(2));
  const totalCo2eTons = Math.round(co2eVeh + co2eCd + co2eHeat + co2eMist + co2eCook);
  const aqiDrop = Math.min(baselineAqi - 50, Math.round(totalPm25Tons * 4.1));
  const simulatedAqi = Math.max(50, baselineAqi - aqiDrop);

  const baselineRule = GrapStageClassifier.classifyStage(baselineAqi);
  const simulatedRule = GrapStageClassifier.classifyStage(simulatedAqi);
  const rank: Record<string, number> = { NONE: 0, STAGE_I: 1, STAGE_II: 2, STAGE_III: 3, STAGE_IV: 4 };

  return {
    avoidedPm25TonsPerDay: totalPm25Tons,
    avoidedCo2eTonsPerDay: totalCo2eTons,
    projectedAqiDrop: aqiDrop,
    simulatedAqi,
    baselineStage: baselineRule.stage,
    simulatedStage: simulatedRule.stage,
    isDeescalated: rank[simulatedRule.stage] < rank[baselineRule.stage],
  };
}

export function generateRwaCharterText(rwaName: string, curbs: CityCurbsState, impact: AirshedImpactResult): string {
  return `========================================================================\n` +
    `RESIDENT WELFARE ASSOCIATION (RWA) CLEAN AIR ACTION CHARTER & PLEDGE\n` +
    `Adoption Under Statutory CAQM GRAP Directive — Delhi NCR Airshed\n` +
    `========================================================================\n` +
    `RWA / Society: ${rwaName}\n` +
    `Airshed Baseline AQI: ${impact.simulatedAqi + impact.projectedAqiDrop} | Projected AQI: ${impact.simulatedAqi} (-${impact.projectedAqiDrop} pts)\n\n` +
    `COMMUNITY ACTION PLEDGES ADOPTED:\n` +
    `1. VEHICULAR RATIONING: ${curbs.oddEvenVehicularPct}% society trip reduction via carpooling & Delhi Metro.\n` +
    `2. C&D DUST CONTROL: ${curbs.cdDustMoratoriumPct}% compliance with geotextile covers & zero unpaved sand.\n` +
    `3. SECURITY HEATING: ${curbs.nightHeatingElectricPct}% electric heaters for night watchmen (biomass ban).\n` +
    `4. WATER MISTING: Active local suppression misting deployed across corridors.\n` +
    `5. CLEAN COOKING: ${curbs.inductionCookingPct}% transition of domestic domestic staff quarters to induction.\n\n` +
    `PROJECTED ENVIRONMENTAL DIVIDEND:\n` +
    `- Collective Airshed Fine Particulate Cut: ${impact.avoidedPm25TonsPerDay} tons PM2.5 / day\n` +
    `- Carbon Emission Abatement: ${impact.avoidedCo2eTonsPerDay.toLocaleString()} tons CO2e / day\n` +
    `- Statutory Compliance: Transition towards ${impact.simulatedStage} de-escalation\n\n` +
    `Signed and Ratified by General Body, ${rwaName}.\n` +
    `Clean Air is a Fundamental Civic Right (Constitution of India, Art. 21).\n` +
    `========================================================================`;
}

export const GrapPolicySimulator: React.FC<{ initialBaselineAqi?: number }> = ({ initialBaselineAqi = 465 }) => {
  const [curbs, setCurbs] = useState<CityCurbsState>({
    oddEvenVehicularPct: 30,
    cdDustMoratoriumPct: 75,
    nightHeatingElectricPct: 80,
    mistingCannonsCount: 60,
    inductionCookingPct: 50,
  });
  const [rwaModalOpen, setRwaModalOpen] = useState(false);
  const [rwaName, setRwaName] = useState('Vasant Kunj Sector C RWA');

  const impact = calculateAirshedCurbsImpact(initialBaselineAqi, curbs);
  const charterText = generateRwaCharterText(rwaName, curbs, impact);

  const updateCurb = (key: keyof CityCurbsState, val: number) => {
    setCurbs((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="p-4 sm:p-6 rounded-2xl border border-border bg-card space-y-6" role="region" aria-label="CAQM GRAP Community Policy Sandbox">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">Community Impact & CAQM GRAP Policy Sandbox</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Model the collective dividend of statutory curbs on the Delhi NCR airshed.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRwaModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <FileCheck className="w-3.5 h-3.5" />
          <span>Generate RWA Action Charter</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-muted/30 border border-border/60 p-3 rounded-xl text-center space-y-1">
          <span className="text-[10px] text-muted-foreground uppercase font-medium flex items-center justify-center gap-1">
            <TrendingDown className="w-3.5 h-3.5 text-emerald-400" />
            <span>PM₂.₅ Reduction</span>
          </span>
          <div className="text-xl font-bold font-mono text-emerald-400 tabular-nums">
            -{impact.avoidedPm25TonsPerDay} <span className="text-xs font-normal text-muted-foreground">tons/day</span>
          </div>
        </div>

        <div className="bg-muted/30 border border-border/60 p-3 rounded-xl text-center space-y-1">
          <span className="text-[10px] text-muted-foreground uppercase font-medium flex items-center justify-center gap-1">
            <Leaf className="w-3.5 h-3.5 text-teal-400" />
            <span>Carbon Abatement</span>
          </span>
          <div className="text-xl font-bold font-mono text-teal-400 tabular-nums">
            -{impact.avoidedCo2eTonsPerDay.toLocaleString()} <span className="text-xs font-normal text-muted-foreground">tons/day</span>
          </div>
        </div>

        <div className="bg-muted/30 border border-border/60 p-3 rounded-xl text-center space-y-1">
          <span className="text-[10px] text-muted-foreground uppercase font-medium flex items-center justify-center gap-1">
            <Sliders className="w-3.5 h-3.5 text-sky-400" />
            <span>Projected AQI Drop</span>
          </span>
          <div className="text-xl font-bold font-mono text-sky-400 tabular-nums">
            -{impact.projectedAqiDrop} <span className="text-xs font-normal text-muted-foreground">points</span>
          </div>
        </div>

        <div className={`p-3 rounded-xl border text-center space-y-1 ${impact.isDeescalated ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-muted/30 border-border/60'}`}>
          <span className="text-[10px] text-muted-foreground uppercase font-medium flex items-center justify-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>GRAP Status</span>
          </span>
          <div className="text-xs font-bold font-mono text-foreground flex items-center justify-center gap-1 pt-1">
            <span>{impact.baselineStage}</span>
            <ArrowRight className="w-3 h-3 text-muted-foreground" />
            <span className={impact.isDeescalated ? 'text-emerald-400' : 'text-foreground'}>{impact.simulatedStage}</span>
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-2">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-foreground">
            <span>Odd-Even Private Vehicle Rationing (0% - 50%)</span>
            <span className="font-mono text-primary font-bold">{curbs.oddEvenVehicularPct}%</span>
          </div>
          <input
            type="range" min="0" max="50" step="5" value={curbs.oddEvenVehicularPct}
            onChange={(e) => updateCurb('oddEvenVehicularPct', parseInt(e.target.value, 10))}
            className="w-full accent-primary cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-foreground">
            <span>Construction & Demolition (C&D) Dust Moratorium</span>
            <span className="font-mono text-primary font-bold">{curbs.cdDustMoratoriumPct}%</span>
          </div>
          <input
            type="range" min="0" max="100" step="5" value={curbs.cdDustMoratoriumPct}
            onChange={(e) => updateCurb('cdDustMoratoriumPct', parseInt(e.target.value, 10))}
            className="w-full accent-primary cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-foreground">
            <span>Night Guard Electric Heating (Biomass Fire Replacement)</span>
            <span className="font-mono text-primary font-bold">{curbs.nightHeatingElectricPct}%</span>
          </div>
          <input
            type="range" min="0" max="100" step="5" value={curbs.nightHeatingElectricPct}
            onChange={(e) => updateCurb('nightHeatingElectricPct', parseInt(e.target.value, 10))}
            className="w-full accent-primary cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-foreground">
            <span>Anti-Smog Water Misting Cannons</span>
            <span className="font-mono text-primary font-bold">{curbs.mistingCannonsCount} units</span>
          </div>
          <input
            type="range" min="0" max="150" step="10" value={curbs.mistingCannonsCount}
            onChange={(e) => updateCurb('mistingCannonsCount', parseInt(e.target.value, 10))}
            className="w-full accent-primary cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-foreground">
            <span>Domestic & Roadside Induction Cooking Transition</span>
            <span className="font-mono text-primary font-bold">{curbs.inductionCookingPct}%</span>
          </div>
          <input
            type="range" min="0" max="100" step="5" value={curbs.inductionCookingPct}
            onChange={(e) => updateCurb('inductionCookingPct', parseInt(e.target.value, 10))}
            className="w-full accent-primary cursor-pointer"
          />
        </div>
      </div>

      <RwaPledgeModal
        isOpen={rwaModalOpen}
        charterText={charterText}
        rwaName={rwaName}
        onClose={() => setRwaModalOpen(false)}
        onChangeRwaName={setRwaName}
      />
    </div>
  );
};
