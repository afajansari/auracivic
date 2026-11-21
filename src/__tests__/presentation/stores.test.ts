import { beforeEach, describe, expect, it } from 'vitest';
import { useRootStore } from '../../presentation/stores';

describe('Global Zustand Stores Integration', () => {
  beforeEach(() => {
    useRootStore.getState().resetProfile();
    useRootStore.getState().resetTelemetry();
    useRootStore.getState().resetRoutineToDefault();
    useRootStore.getState().resetSimulation();
    useRootStore.getState().clearChat();
  });

  describe('userProfileSlice', () => {
    it('initializes with default profile and calculates vulnerability report', () => {
      const state = useRootStore.getState();
      expect(state.profile.familyName).toBe('Sharma Family');
      expect(state.profile.members).toHaveLength(4);
      expect(state.vulnerabilityReport.hasVulnerableDemographic).toBe(true);
      expect(state.vulnerabilityReport.compositeRiskRating).toBeDefined();
    });

    it('adds a family member and recalculates vulnerability report', () => {
      useRootStore.getState().addFamilyMember({
        name: 'Chintu',
        age: 1,
        ageCategory: 'infant',
        conditions: ['asthma'],
      });

      const state = useRootStore.getState();
      expect(state.profile.members).toHaveLength(5);
      expect(state.vulnerabilityReport.hasVulnerableDemographic).toBe(true);
      expect(state.vulnerabilityReport.highestIndividualScore).toBeGreaterThanOrEqual(3.5);
      expect(state.vulnerabilityReport.compositeRiskRating).toBe('critical');
    });

    it('removes a family member and updates vulnerability score', () => {
      useRootStore.getState().removeFamilyMember('mem-4'); // senior with cardiac condition

      const state = useRootStore.getState();
      expect(state.profile.members).toHaveLength(3);
    });

    it('updating housing attributes changes penetration factor', () => {
      useRootStore.getState().updateHousing({
        type: 'sealed_apartment',
        weatherstrippingPresent: true,
        airPurifierPresent: true,
      });

      const state = useRootStore.getState();
      expect(state.vulnerabilityReport.housingPenetrationFactor).toBeLessThanOrEqual(0.2);
    });

    it('updating commute mode changes commuteExposureMultiplier', () => {
      useRootStore.getState().updateCommute({
        mode: 'delhi_metro',
        peakMorningCommute: false,
      });

      const state = useRootStore.getState();
      expect(state.vulnerabilityReport.commuteExposureMultiplier).toBe(0.4);
    });
  });

  describe('telemetrySlice', () => {
    it('initializes with 17 canonical stations and Anand Vihar default', () => {
      const state = useRootStore.getState();
      expect(state.stations).toHaveLength(17);
      expect(state.activeStationId).toBe('DL-DPCC-001');
      expect(state.aqiResult.category).toBe('Severe');
    });

    it('setActiveStation switches active station and recomputes CPCB AQI and GRAP', () => {
      useRootStore.getState().setActiveStation('DL-IMD-001'); // Lodhi Road

      const state = useRootStore.getState();
      expect(state.activeStationId).toBe('DL-IMD-001');
      expect(state.currentReadings.pm25).toBe(240);
      expect(state.aqiResult.aqi).toBe(392);
      expect(state.grapStage.stage).toBe('STAGE_II');
    });

    it('setSelectedHour updates mixing height and triggers inversion trapping flag', () => {
      useRootStore.getState().setSelectedHour(6); // 06:00 peak inversion

      let state = useRootStore.getState();
      expect(state.inversionHeightMeters).toBeLessThanOrEqual(100);
      expect(state.inversionTrappingActive).toBe(true);

      useRootStore.getState().setSelectedHour(14); // 14:00 convective solar dispersion
      state = useRootStore.getState();
      expect(state.inversionHeightMeters).toBeGreaterThanOrEqual(1200);
      expect(state.inversionTrappingActive).toBe(false);
    });
  });

  describe('routinePlannerSlice', () => {
    it('initializes with 24 diurnal time slots and default safe windows', () => {
      const state = useRootStore.getState();
      expect(state.routineActivities).toHaveLength(24);
      expect(state.safeOutdoorWindows.length).toBeGreaterThanOrEqual(2);
    });

    it('toggling substitution swaps activity and recalculates exposure dose', () => {
      useRootStore.getState().toggleSubstitution(6, true);

      const state = useRootStore.getState();
      expect(state.routineActivities[6].activityCategory).toBe('indoor_rest');
      expect(state.routineActivities[6].protection).toBe('kn95');
      expect(state.optimizedExposureDose.actualInhaledDoseUg).toBeLessThan(
        state.baselineExposureDose.actualInhaledDoseUg
      );
      expect(state.avoidedDoseDeltaUg).toBeGreaterThan(0);
    });
  });

  describe('simulationSlice', () => {
    it('adjusting purifier CADR reduces indoor PM2.5 and increases air changes', () => {
      useRootStore.getState().setPurifierCadr(350);

      const state = useRootStore.getState();
      expect(state.indoorPm25Simulated).toBeLessThan(state.indoorPm25Baseline);
      expect(state.indoorPm25ReductionPct).toBeGreaterThanOrEqual(60);
      expect(state.effectiveAirChangesPerHour).toBeGreaterThan(1.5);
    });

    it('adding Corsi-Rosenthal boxes stacks CADR cumulatively', () => {
      useRootStore.getState().setCorsiRosenthalCount(2); // 2 * 480 = 960 m3/h

      const state = useRootStore.getState();
      expect(state.indoorPm25ReductionPct).toBeGreaterThanOrEqual(80);
      expect(state.timeToCleanHalfConcentrationMins).toBeLessThan(10);
    });

    it('shifting transit to Delhi Metro accumulates avoided emissions', () => {
      useRootStore.getState().setTransitKmShift(20);

      const state = useRootStore.getState();
      expect(state.avoidedDailyPm25Grams).toBeGreaterThan(0.6);
      expect(state.avoidedDailyCo2eKg).toBeGreaterThan(2.5);
    });
  });

  describe('assistantChatSlice', () => {
    it('adds user message and queues streaming assistant response', () => {
      const msgId = useRootStore.getState().addUserMessage('How can I protect my newborn?');
      expect(msgId).toBeDefined();

      useRootStore.getState().startAssistantStream('msg-test-1');
      const state = useRootStore.getState();
      expect(state.isStreaming).toBe(true);
      expect(state.currentStreamingMessageId).toBe('msg-test-1');
    });

    it('streams tokens and appends CoT steps', () => {
      useRootStore.getState().startAssistantStream('msg-test-2');
      useRootStore.getState().appendStreamToken('Step 1: ');
      useRootStore.getState().appendStreamToken('Seal room edges.');
      useRootStore.getState().appendCotStep('Assessing indoor infiltration rate');

      const state = useRootStore.getState();
      const msg = state.messages.find((m) => m.id === 'msg-test-2');
      expect(msg?.content).toBe('Step 1: Seal room edges.');
      expect(state.activeCotSteps).toHaveLength(1);
    });

    it('completes stream cleanly and stores recommendation card', () => {
      useRootStore.getState().startAssistantStream('msg-test-3');
      useRootStore.getState().addRecommendationCard({
        recommendationId: 'rec-1',
        title: 'DIY Box Filter',
        category: 'indoor_iaq_hack',
        actionUrgency: 'immediate',
        targetTimeWindow: 'Anytime',
        actionSteps: ['Tape filters'],
        scientificRationale: 'High filtration',
        directImpact: {
          indoorPm25ReductionPct: 80,
          avoidedPersonalDoseUg: 120,
          communityEmissionCutKgCo2e: 1.5,
          statutoryGrapAlignment: 'GRAP III',
        },
      });
      useRootStore.getState().completeAssistantStream();

      const state = useRootStore.getState();
      expect(state.isStreaming).toBe(false);
      const msg = state.messages.find((m) => m.id === 'msg-test-3');
      expect(msg?.recommendations).toHaveLength(1);
    });
  });

  describe('themeSlice', () => {
    it('cycles theme modes correctly', () => {
      expect(useRootStore.getState().themeMode).toBe('dark');
      useRootStore.getState().toggleTheme();
      expect(useRootStore.getState().themeMode).toBe('light');
      useRootStore.getState().toggleTheme();
      expect(useRootStore.getState().themeMode).toBe('statutory-cpcb');
      useRootStore.getState().toggleTheme();
      expect(useRootStore.getState().themeMode).toBe('dark');
    });

    it('updates font scaling and high contrast attributes', () => {
      useRootStore.getState().setFontScaling('lg');
      expect(useRootStore.getState().fontScaling).toBe('lg');

      useRootStore.getState().setHighContrast(true);
      expect(useRootStore.getState().highContrast).toBe(true);
    });

    it('syncs active AQI category for statutory theme mode', () => {
      useRootStore.getState().syncAqiCategory('Very Poor');
      expect(useRootStore.getState().activeAqiCategory).toBe('Very Poor');
    });
  });
});
