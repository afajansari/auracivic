import { describe, it, expect, beforeEach } from 'vitest';
import {
  buildMembersFromDemographics,
  calculateVulnerabilityMultiplier,
  DEFAULT_WIZARD_VALUES,
  familyProfileFormSchema,
  getHealthGuidance,
  getRiskLevel,
} from '@/presentation/components/wizard/FamilyProfileValidationSchema';
import { useRootStore } from '@/presentation/stores';
import { FamilyAirProfile } from '@/domain/persona/types';

describe('FamilyProfileModal & Store Synchronization Integration', () => {
  beforeEach(() => {
    useRootStore.getState().resetProfile();
  });

  it('verifies default wizard form schema parses cleanly', () => {
    const parseResult = familyProfileFormSchema.safeParse(DEFAULT_WIZARD_VALUES);
    expect(parseResult.success).toBe(true);
  });

  it('rejects invalid departure times and negative ages via Zod', () => {
    const invalidTime = {
      ...DEFAULT_WIZARD_VALUES,
      commute: { ...DEFAULT_WIZARD_VALUES.commute, departureTime: '26:00' },
    };
    expect(familyProfileFormSchema.safeParse(invalidTime).success).toBe(false);

    const negativeAge = {
      ...DEFAULT_WIZARD_VALUES,
      demographics: {
        ...DEFAULT_WIZARD_VALUES.demographics,
        members: [{ id: 'm1', name: 'X', age: -3, ageCategory: 'child' as const, conditions: ['none' as const] }],
      },
    };
    expect(familyProfileFormSchema.safeParse(negativeAge).success).toBe(false);
  });

  it('buildMembersFromDemographics correctly constructs genuine domain FamilyMember entities', () => {
    const demographics = {
      ...DEFAULT_WIZARD_VALUES.demographics,
      familyName: 'Gupta Household',
      hasInfantUnder2: true,
      hasSeniorOver65: true,
      hasAsthmaCopd: true,
      hasCardiacCondition: true,
      hasPregnantMember: true,
    };

    const members = buildMembersFromDemographics(demographics);
    expect(members.length).toBe(4);

    const infant = members.find((m) => m.ageCategory === 'infant');
    expect(infant).toBeDefined();
    expect(infant?.age).toBe(1);

    const senior = members.find((m) => m.ageCategory === 'senior');
    expect(senior).toBeDefined();
    expect(senior?.conditions).toContain('cardiac');

    const pregnant = members.find((m) => m.conditions.includes('pregnancy'));
    expect(pregnant).toBeDefined();
  });

  it('synchronizes demographic selections directly into useRootStore userProfileSlice', () => {
    const demographics = {
      ...DEFAULT_WIZARD_VALUES.demographics,
      familyName: 'Kapoor Family',
      hasInfantUnder2: true,
      hasAsthmaCopd: true,
      hasSeniorOver65: false,
    };

    const members = buildMembersFromDemographics(demographics);
    const profile: FamilyAirProfile = {
      id: 'profile-test-1',
      familyName: demographics.familyName,
      members,
      housing: DEFAULT_WIZARD_VALUES.housing,
      commute: DEFAULT_WIZARD_VALUES.commute,
      preferredStationId: 'DL-DPCC-001',
    };

    useRootStore.getState().loadProfile(profile);

    const storedProfile = useRootStore.getState().profile;
    expect(storedProfile.familyName).toBe('Kapoor Family');
    expect(storedProfile.members.length).toBe(2);
    expect(useRootStore.getState().isProfileConfigured).toBe(true);

    const report = useRootStore.getState().vulnerabilityReport;
    expect(report.hasVulnerableDemographic).toBe(true);
    expect(report.compositeRiskRating).toBe('high');
  });

  it('calculates vulnerability multipliers across risk tiers', () => {
    const lowRisk = calculateVulnerabilityMultiplier(
      {
        ...DEFAULT_WIZARD_VALUES.demographics,
        hasInfantUnder2: false,
        hasSeniorOver65: false,
        hasAsthmaCopd: false,
        hasCardiacCondition: false,
        hasPregnantMember: false,
      },
      { ...DEFAULT_WIZARD_VALUES.housing, type: 'sealed_apartment', airPurifierPresent: true, weatherstrippingPresent: true },
      { ...DEFAULT_WIZARD_VALUES.commute, mode: 'delhi_metro', peakMorningCommute: false }
    );
    expect(lowRisk.riskLevel).toBe('low');
    expect(lowRisk.multiplier).toBeLessThan(1.4);

    const criticalRisk = calculateVulnerabilityMultiplier(
      {
        ...DEFAULT_WIZARD_VALUES.demographics,
        hasInfantUnder2: true,
        hasAsthmaCopd: true,
        hasSeniorOver65: true,
      },
      { ...DEFAULT_WIZARD_VALUES.housing, type: 'unsealed_masonry', airPurifierPresent: false },
      { ...DEFAULT_WIZARD_VALUES.commute, mode: 'two_wheeler', peakMorningCommute: true }
    );
    expect(criticalRisk.riskLevel).toBe('critical');
    expect(criticalRisk.multiplier).toBeGreaterThanOrEqual(2.8);
  });
});
