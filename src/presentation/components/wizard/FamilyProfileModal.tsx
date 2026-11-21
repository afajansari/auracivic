'use client';

import React, { useState, useEffect } from 'react';
import { useRootStore } from '@/presentation/stores';
import { FamilyAirProfile, AgeCategory } from '@/domain/persona/types';
import {
  buildMembersFromDemographics,
  calculateVulnerabilityMultiplier,
  DEFAULT_WIZARD_VALUES,
  FamilyProfileFormValues,
} from './FamilyProfileValidationSchema';
import { DemographicsStep } from './DemographicsStep';
import { HousingEnvelopeStep } from './HousingEnvelopeStep';
import { CommuteStep } from './CommuteStep';
import { VulnerabilityScoreCard } from './VulnerabilityScoreCard';
import { WizardStepHeader } from './WizardStepHeader';
import { WizardFooter } from './WizardFooter';

interface FamilyProfileModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const FamilyProfileModal: React.FC<FamilyProfileModalProps> = ({ isOpen, onClose }) => {
  const storeIsWizardOpen = useRootStore((s) => s.isWizardOpen);
  const setStoreIsWizardOpen = useRootStore((s) => s.setIsWizardOpen);
  const isWizardOpen = isOpen !== undefined ? isOpen : storeIsWizardOpen;
  const setIsWizardOpen = React.useCallback((open: boolean) => {
    if (onClose && !open) onClose();
    setStoreIsWizardOpen(open);
  }, [onClose, setStoreIsWizardOpen]);
  const loadProfile = useRootStore((s) => s.loadProfile);
  const recalculateDoses = useRootStore((s) => s.recalculateDoses);

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FamilyProfileFormValues>(DEFAULT_WIZARD_VALUES);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isWizardOpen) setIsWizardOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isWizardOpen, setIsWizardOpen]);

  if (!isWizardOpen) return null;

  const scoreDetails = calculateVulnerabilityMultiplier(formData.demographics, formData.housing, formData.commute);

  const handleSave = () => {
    const members = buildMembersFromDemographics(formData.demographics);
    const updatedProfile: FamilyAirProfile = {
      id: `profile-${Date.now()}`,
      familyName: formData.demographics.familyName,
      members,
      housing: {
        type: formData.housing.type,
        airPurifierPresent: formData.housing.airPurifierPresent,
        purifierCadrM3H: formData.housing.purifierCadrM3H,
        roomVolumeM3: formData.housing.roomVolumeM3,
        weatherstrippingPresent: formData.housing.weatherstrippingPresent,
        indoorPlantsPresent: formData.housing.indoorPlantsPresent,
        cookingFuelType: formData.housing.cookingFuelType,
      },
      commute: {
        mode: formData.commute.mode,
        dailyDistanceKm: formData.commute.dailyDistanceKm,
        peakMorningCommute: formData.commute.peakMorningCommute,
      },
      preferredStationId: formData.preferredStationId,
    };

    loadProfile(updatedProfile);
    const sensitiveAge: AgeCategory = formData.demographics.hasInfantUnder2
      ? 'infant'
      : formData.demographics.hasSeniorOver65
      ? 'senior'
      : 'adult';
    recalculateDoses(350, sensitiveAge, formData.demographics.hasAsthmaCopd);
    setIsWizardOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="family-wizard-title"
    >
      <div className="w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        <WizardStepHeader currentStep={currentStep} totalSteps={4} onClose={() => setIsWizardOpen(false)} />

        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {currentStep === 1 && (
            <DemographicsStep
              values={formData.demographics}
              onChange={(upd) => setFormData((p) => ({ ...p, demographics: { ...p.demographics, ...upd } }))}
            />
          )}

          {currentStep === 2 && (
            <HousingEnvelopeStep
              values={formData.housing}
              onChange={(upd) => setFormData((p) => ({ ...p, housing: { ...p.housing, ...upd } }))}
            />
          )}

          {currentStep === 3 && (
            <CommuteStep
              values={formData.commute}
              onChange={(upd) => setFormData((p) => ({ ...p, commute: { ...p.commute, ...upd } }))}
            />
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">Step 4: Household Vulnerability Synthesis</h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Review the real-time computed vulnerability score before applying profile to the routine planner.
                </p>
              </div>
              <VulnerabilityScoreCard scoreDetails={scoreDetails} familyName={formData.demographics.familyName} />
            </div>
          )}
        </div>

        <WizardFooter
          currentStep={currentStep}
          totalSteps={4}
          onPrev={() => setCurrentStep((s) => Math.max(1, s - 1))}
          onNext={() => setCurrentStep((s) => Math.min(4, s + 1))}
          onSave={handleSave}
        />
      </div>
    </div>
  );
};
