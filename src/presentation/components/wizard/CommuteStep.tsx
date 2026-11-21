'use client';

import React from 'react';
import { Train, Car, Bike, Sparkles, Clock } from 'lucide-react';
import { CommuteHabitValues } from './FamilyProfileValidationSchema';

interface CommuteStepProps {
  values: CommuteHabitValues;
  onChange: (updates: Partial<CommuteHabitValues>) => void;
}

const MODES: Array<{
  id: CommuteHabitValues['mode'];
  label: string;
  icon: React.ReactNode;
  riskNote: string;
}> = [
  {
    id: 'delhi_metro',
    label: 'Delhi Metro',
    icon: <Train className="w-4 h-4 text-emerald-500" />,
    riskNote: 'Minimal exposure (subterranean HVAC filtration)',
  },
  {
    id: 'ev',
    label: 'Electric Vehicle / Closed AC',
    icon: <Sparkles className="w-4 h-4 text-teal-500" />,
    riskNote: 'Cabin recirculate reduces infiltration by 65%',
  },
  {
    id: 'solo_car_petrol',
    label: 'Car (Cabin Recirculate)',
    icon: <Car className="w-4 h-4 text-blue-500" />,
    riskNote: 'Moderate exposure with HEPA cabin filter',
  },
  {
    id: 'two_wheeler',
    label: 'Motorcycle / Scooter',
    icon: <Bike className="w-4 h-4 text-red-500" />,
    riskNote: 'Extreme direct exposure to road exhaust plume',
  },
  {
    id: 'wfh',
    label: 'Work From Home (WFH)',
    icon: <Sparkles className="w-4 h-4 text-purple-500" />,
    riskNote: 'Zero commute exposure',
  },
];

export const CommuteStep: React.FC<CommuteStepProps> = ({ values, onChange }) => {
  return (
    <div className="space-y-5" role="group" aria-labelledby="commute-step-title">
      <div>
        <h3 id="commute-step-title" className="text-base font-semibold text-foreground">
          Step 3: Commute Habit & Transit Exposure
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          Commuter transit mode dictates acute microenvironmental particulate inhalation.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Primary Daily Commuting Mode</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label="Commuting Modes">
          {MODES.map((mode) => {
            const isSelected = values.mode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => onChange({ mode: mode.id })}
                className={`min-h-[50px] p-3 text-left rounded-lg border transition-all flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                  isSelected ? 'border-primary bg-primary/10 shadow-sm' : 'border-border bg-card hover:border-border/80'
                }`}
              >
                <div className="shrink-0">{mode.icon}</div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-foreground">{mode.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{mode.riskNote}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="distance-input" className="block text-sm font-medium text-foreground mb-1.5 flex items-center justify-between">
            <span>Daily Round-Trip Distance</span>
            <span className="text-xs font-mono text-primary">{values.dailyDistanceKm} km</span>
          </label>
          <input
            id="distance-input"
            type="range"
            min="1"
            max="80"
            value={values.dailyDistanceKm}
            onChange={(e) => onChange({ dailyDistanceKm: parseFloat(e.target.value) || 1 })}
            className="w-full accent-primary min-h-[44px]"
          />
        </div>

        <div>
          <label htmlFor="departure-time-input" className="block text-sm font-medium text-foreground mb-1.5">
            Morning Departure Time
          </label>
          <input
            id="departure-time-input"
            type="time"
            value={values.departureTime}
            onChange={(e) => onChange({ departureTime: e.target.value })}
            className="w-full min-h-[44px] px-3.5 rounded-lg border border-border bg-card text-foreground font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          />
        </div>
      </div>

      <div className="p-3.5 rounded-lg border border-border bg-card flex items-start gap-3">
        <Clock className="w-5 h-5 text-amber-500 mt-1 shrink-0" />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Peak Morning Inversion Window Commute</span>
            <label
              htmlFor="peak-commute-toggle"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
            >
              <input
                id="peak-commute-toggle"
                type="checkbox"
                checked={values.peakMorningCommute}
                onChange={(e) => onChange({ peakMorningCommute: e.target.checked })}
                className="w-5 h-5 accent-primary rounded cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              />
            </label>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Travel occurs between 06:00 and 09:30 AM when ground-level inversion locks in vehicular exhaust.
          </p>
        </div>
      </div>
    </div>
  );
};
