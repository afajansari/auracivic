'use client';

import React from 'react';
import { HousingEnvelopeValues } from './FamilyProfileValidationSchema';
import { CookingFuelSelector } from './CookingFuelSelector';

interface HousingEnvelopeStepProps {
  values: HousingEnvelopeValues;
  onChange: (updates: Partial<HousingEnvelopeValues>) => void;
}

const ARCHETYPES: Array<{
  id: HousingEnvelopeValues['type'];
  title: string;
  desc: string;
  penetration: string;
}> = [
  {
    id: 'sealed_apartment',
    title: 'Sealed Apartment',
    desc: 'Double-glazed or tightly fitted windows, minimal gaps',
    penetration: '35-45% infiltration',
  },
  {
    id: 'unsealed_masonry',
    title: 'Standard Masonry',
    desc: 'Sliding aluminum frames or single-pane wooden sash',
    penetration: '70-85% infiltration',
  },
  {
    id: 'cross_ventilated',
    title: 'Cross-Ventilated',
    desc: 'Continuous air channels, open balcony doors, grilles',
    penetration: '90-100% infiltration',
  },
];

export const HousingEnvelopeStep: React.FC<HousingEnvelopeStepProps> = ({ values, onChange }) => {
  return (
    <div className="space-y-5" role="group" aria-labelledby="housing-step-title">
      <div>
        <h3 id="housing-step-title" className="text-base font-semibold text-foreground">
          Step 2: Housing Envelope & Indoor Filtration
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          Building envelope permeability dictates indoor particulate penetration ratio.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Housing Structural Archetype</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label="Housing Archetype Options">
          {ARCHETYPES.map((arch) => {
            const isSelected = values.type === arch.id;
            return (
              <button
                key={arch.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => onChange({ type: arch.id })}
                className={`min-h-[56px] p-3 text-left rounded-lg border transition-all flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                  isSelected ? 'border-primary bg-primary/10 shadow-sm' : 'border-border bg-card hover:border-border/80'
                }`}
              >
                <div>
                  <div className="text-sm font-medium text-foreground">{arch.title}</div>
                  <div className="text-xs text-muted-foreground mt-1">{arch.desc}</div>
                </div>
                <div className="text-[11px] font-mono text-primary mt-2">{arch.penetration}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="floor-level-input" className="block text-sm font-medium text-foreground mb-1.5 flex items-center justify-between">
            <span>Floor Level (Vertical Position)</span>
            <span className="text-xs font-mono text-primary">Floor {values.floorLevel}</span>
          </label>
          <input
            id="floor-level-input"
            type="range"
            min="0"
            max="30"
            value={values.floorLevel}
            onChange={(e) => onChange({ floorLevel: parseInt(e.target.value, 10) || 0 })}
            className="w-full accent-primary min-h-[44px]"
          />
          <div className="text-xs text-muted-foreground mt-0.5">
            {values.floorLevel <= 2 ? 'Ground shear: High road dust' : 'Upper floor: Inversion wind shear'}
          </div>
        </div>

        <div>
          <label htmlFor="purifier-count-input" className="block text-sm font-medium text-foreground mb-1.5 flex items-center justify-between">
            <span>Active Air Purifier Units</span>
            <span className="text-xs font-mono text-primary">{values.airPurifierCount} Units</span>
          </label>
          <input
            id="purifier-count-input"
            type="range"
            min="0"
            max="6"
            value={values.airPurifierCount}
            onChange={(e) => {
              const count = parseInt(e.target.value, 10) || 0;
              onChange({
                airPurifierCount: count,
                airPurifierPresent: count > 0,
                purifierCadrM3H: count * 250,
              });
            }}
            className="w-full accent-primary min-h-[44px]"
          />
          <div className="text-xs text-muted-foreground mt-0.5">Estimated CADR: {values.airPurifierCount * 250} m³/h</div>
        </div>
      </div>

      <CookingFuelSelector
        value={values.cookingFuelType}
        onChange={(fuel) => onChange({ cookingFuelType: fuel })}
      />
    </div>
  );
};
