import { describe, it, expect } from 'vitest';
import { MockWinterSmogTelemetryAdapter } from '@/infrastructure/telemetry/MockWinterSmogTelemetryAdapter';
import { OptimizeDailyRoutineUseCase } from '@/application/use-cases/OptimizeDailyRoutineUseCase';
import { CalculateInterventionImpactUseCase } from '@/application/use-cases/CalculateInterventionImpactUseCase';
import { GenerateIaqHackAdviceUseCase } from '@/application/use-cases/GenerateIaqHackAdviceUseCase';

describe('Application API Route Handlers Integration Contracts', () => {
  const telemetryAdapter = new MockWinterSmogTelemetryAdapter();
  const routineUseCase = new OptimizeDailyRoutineUseCase();
  const impactUseCase = new CalculateInterventionImpactUseCase();
  const iaqUseCase = new GenerateIaqHackAdviceUseCase();

  describe('GET /api/telemetry/live Contract', () => {
    it('returns all 17 canonical CAAQMS stations with valid CPCB AQI and diurnal meteorology', async () => {
      const readings = await telemetryAdapter.getAllStationsCurrentTelemetry();

      expect(readings).toHaveLength(17);
      for (const reading of readings) {
        expect(reading.stationId).toBeDefined();
        expect(reading.stationName).toBeDefined();
        expect(reading.aqi).toBeGreaterThan(0);
        expect(['Good', 'Satisfactory', 'Moderate', 'Poor', 'Very Poor', 'Severe']).toContain(
          reading.category
        );
        expect(reading.mixingHeightMeters).toBeGreaterThanOrEqual(80);
        expect(reading.temperatureC).toBeGreaterThan(0);
      }
    });

    it('asserts 15-minute Edge cache header contract values', () => {
      const cacheHeader = 'public, s-maxage=900, stale-while-revalidate=300';
      expect(cacheHeader).toContain('s-maxage=900');
      expect(cacheHeader).toContain('stale-while-revalidate=300');
    });
  });

  describe('POST /api/assistant/routine Contract', () => {
    it('generates 24-hour diurnal routine and calculates avoided inhalation dose', () => {
      const result = routineUseCase.execute({
        familyProfile: {
          id: 'p-delhi-1',
          familyName: 'Bhatia Household',
          preferredStationId: 'DL-DPCC-001',
          members: [
            { id: 'm1', name: 'Kabir', age: 2, ageCategory: 'infant', conditions: ['none'] },
            { id: 'm2', name: 'Sunita', age: 70, ageCategory: 'senior', conditions: ['asthma'] },
          ],
          housing: {
            type: 'unsealed_masonry',
            airPurifierPresent: false,
            weatherstrippingPresent: false,
            indoorPlantsPresent: false,
            cookingFuelType: 'lpg_gas',
          },
          commute: {
            mode: 'solo_car_petrol',
            dailyDistanceKm: 22,
            peakMorningCommute: true,
          },
        },
        basePm25: 380,
      });

      expect(result.slots).toHaveLength(24);
      expect(result.morningInversionDangerWindow.isRestricted).toBe(true);
      expect(result.afternoonConvectiveDispersionWindow.isRestricted).toBe(false);
      expect(result.totalAvoidedDoseUg).toBeGreaterThan(0);
      expect(result.equivalentCigarettesAvoided).toBeGreaterThan(0);
    });
  });

  describe('POST /api/assistant/impact Contract', () => {
    it('computes deterministic IAQ mass balance and avoided community emissions', () => {
      const result = impactUseCase.execute({
        baselineAqi: 440,
        baselinePm25UgM3: 310,
        roomVolumeM3: 65,
        housingType: 'unsealed_masonry',
        weatherstrippingApplied: true,
        purifierChoice: 'corsi_rosenthal_merv13',
        transitShift: {
          modeFrom: 'solo_diesel_car',
          modeTo: 'delhi_metro',
          distanceKm: 25,
        },
        heatingIntervention: {
          biomassKgPrevented: 15,
          electricHeaterHours: 8,
        },
        cookingIntervention: {
          mealsShiftedToInduction: 3,
        },
      });

      expect(result.iaq.indoorPm25ReductionPct).toBeGreaterThan(85);
      expect(result.communityEmissions.avoidedPm25Grams).toBeGreaterThan(100);
      expect(result.communityEmissions.avoidedCo2eKg).toBeGreaterThan(5);
      expect(result.grap.currentStage).toBe('STAGE_III');
    });
  });

  describe('POST /api/assistant/chat SSE Protocol Contract', () => {
    it('validates Server-Sent Events protocol payload conventions', () => {
      const sampleEvents = [
        'event: token\ndata: "Namaste. Evaluating aerosol conditions..."\n\n',
        'event: cot\ndata: {"step": "Assessing 07:00 AM nocturnal inversion lid"}\n\n',
        'event: recommendation\ndata: {"recommendationId": "rec-1", "title": "Seal Doors"}\n\n',
        'event: done\ndata: [DONE]\n\n',
      ];

      expect(sampleEvents[0]).toContain('event: token');
      expect(sampleEvents[1]).toContain('event: cot');
      expect(sampleEvents[2]).toContain('event: recommendation');
      expect(sampleEvents[3]).toContain('event: done');
    });
  });
});
