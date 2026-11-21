'use client';

import React from 'react';
import { User, Baby, HeartPulse, Stethoscope, Users, Cat } from 'lucide-react';
import { DemographicsValues } from './FamilyProfileValidationSchema';

interface DemographicsStepProps {
  values: DemographicsValues;
  onChange: (updates: Partial<DemographicsValues>) => void;
}

interface DemographicToggleConfig {
  key: keyof Omit<DemographicsValues, 'familyName' | 'members'>;
  label: string;
  description: string;
  icon: React.ReactNode;
}

const DEMOGRAPHIC_CONFIGS: DemographicToggleConfig[] = [
  {
    key: 'hasInfantUnder2',
    label: 'Infants & Toddlers (< 2 yrs)',
    description: 'Immature airway mucosa, high respiratory minute volume',
    icon: <Baby className="w-5 h-5 text-amber-500" />,
  },
  {
    key: 'hasAsthmaCopd',
    label: 'Asthma or COPD Patients',
    description: 'Airway hyper-reactivity and bronchial constriction risk',
    icon: <Stethoscope className="w-5 h-5 text-red-500" />,
  },
  {
    key: 'hasCardiacCondition',
    label: 'Cardiac & Vascular Conditions',
    description: 'Systemic inflammation and thrombotic vulnerability',
    icon: <HeartPulse className="w-5 h-5 text-rose-500" />,
  },
  {
    key: 'hasSeniorOver65',
    label: 'Seniors (65+ yrs)',
    description: 'Reduced mucociliary clearance and baseline reserve',
    icon: <Users className="w-5 h-5 text-purple-500" />,
  },
  {
    key: 'hasPregnantMember',
    label: 'Pregnant Members',
    description: 'Fetal micro-particulate transplacental exposure risk',
    icon: <User className="w-5 h-5 text-pink-500" />,
  },
  {
    key: 'hasPets',
    label: 'Domestic Pets (Dogs / Cats)',
    description: 'Ground-level aerosol inhalation and respiratory stress',
    icon: <Cat className="w-5 h-5 text-emerald-500" />,
  },
];

export const DemographicsStep: React.FC<DemographicsStepProps> = ({ values, onChange }) => {
  const handleToggle = (key: keyof Omit<DemographicsValues, 'familyName' | 'members'>) => {
    onChange({ [key]: !values[key] });
  };

  return (
    <div className="space-y-5" role="group" aria-labelledby="demographics-step-title">
      <div>
        <h3 id="demographics-step-title" className="text-base font-semibold text-foreground">
          Step 1: Family Demographics & Health Baseline
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          Select vulnerable household members to tailor atmospheric risk advisories.
        </p>
      </div>

      <div>
        <label htmlFor="family-name-input" className="block text-sm font-medium text-foreground mb-1.5">
          Household / Family Identifier
        </label>
        <input
          id="family-name-input"
          type="text"
          value={values.familyName}
          onChange={(e) => onChange({ familyName: e.target.value })}
          placeholder="e.g. Sharma Family"
          className="w-full min-h-[44px] px-3.5 rounded-lg border border-border bg-card text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Vulnerability Checkboxes">
        {DEMOGRAPHIC_CONFIGS.map((item) => {
          const isChecked = Boolean(values[item.key]);
          return (
            <button
              key={item.key}
              type="button"
              role="checkbox"
              aria-checked={isChecked}
              tabIndex={0}
              onClick={() => handleToggle(item.key)}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  handleToggle(item.key);
                }
              }}
              className={`min-h-[56px] p-3 text-left rounded-lg border transition-all flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                isChecked
                  ? 'border-primary bg-primary/10 shadow-sm'
                  : 'border-border bg-card hover:border-border/80'
              }`}
            >
              <div className="mt-0.5 shrink-0">{item.icon}</div>
              <div className="flex-1">
                <div className="text-sm font-medium text-foreground">{item.label}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{item.description}</div>
              </div>
              <div
                className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center shrink-0 ${
                  isChecked ? 'bg-primary border-primary text-primary-foreground' : 'border-border bg-background'
                }`}
              >
                {isChecked && <span className="text-xs font-bold leading-none">✓</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
