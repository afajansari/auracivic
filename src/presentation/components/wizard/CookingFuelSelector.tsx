'use client';

import React from 'react';
import { Flame, Zap } from 'lucide-react';
import { HousingEnvelopeValues } from './FamilyProfileValidationSchema';

interface CookingFuelSelectorProps {
  value: HousingEnvelopeValues['cookingFuelType'];
  onChange: (fuel: HousingEnvelopeValues['cookingFuelType']) => void;
}

const FUEL_OPTIONS = [
  { id: 'electric_induction' as const, label: 'Induction / Electric', icon: <Zap className="w-4 h-4 text-emerald-500" /> },
  { id: 'lpg_gas' as const, label: 'Piped / LPG Gas', icon: <Flame className="w-4 h-4 text-amber-500" /> },
  { id: 'biomass_chulha' as const, label: 'Biomass / Solid', icon: <Flame className="w-4 h-4 text-red-500" /> },
];

export const CookingFuelSelector: React.FC<CookingFuelSelectorProps> = ({ value, onChange }) => {
  return (
    <div>
      <label className="block text-sm font-medium text-foreground mb-2">Primary Cooking Fuel Source</label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="radiogroup" aria-label="Cooking Fuel Options">
        {FUEL_OPTIONS.map((fuel) => {
          const isSelected = value === fuel.id;
          return (
            <button
              key={fuel.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onClick={() => onChange(fuel.id)}
              className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-2 justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                isSelected
                  ? 'border-primary bg-primary/10 text-foreground font-semibold shadow-sm'
                  : 'border-border bg-card text-muted-foreground hover:border-border/80'
              }`}
            >
              {fuel.icon}
              <span>{fuel.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
