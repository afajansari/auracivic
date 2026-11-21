import { describe, it, expect } from 'vitest';
import { CleanAirRecommendation } from '@/presentation/stores/assistantChatSlice';

describe('CleanAirRecommendationCard Structured Schema Contract', () => {
  const sampleCard: CleanAirRecommendation = {
    recommendationId: 'rec-cr-box-stage4',
    title: 'Deploy DIY Corsi-Rosenthal Box in Master Bedroom',
    category: 'indoor_iaq_hack',
    actionUrgency: 'immediate',
    targetTimeWindow: 'Immediate (Active Nocturnal Inversion Cap)',
    actionSteps: [
      'Tape 4 MERV-13 pleated filters into a cube with 20-inch box fan atop',
      'Seal bottom cardboard shroud with duct tape for airtight seal',
      'Run fan on High setting to achieve 480 m³/h CADR yield',
    ],
    scientificRationale:
      'Mass balance dynamics demonstrate CADR of 480 m³/h achieves 8.2 effective air changes/hour in 50m³ bedroom, clearing 91% of infiltrated PM2.5 in 22 minutes.',
    directImpact: {
      indoorPm25ReductionPct: 91,
      avoidedPersonalDoseUg: 312,
      communityEmissionCutKgCo2e: 1.4,
      statutoryGrapAlignment: 'GRAP IV',
    },
    lowCostAlternativeHack: {
      title: 'Double-Fold Polyethylene Window Edge Sealing',
      estimatedCostInr: 350,
      effectivenessRatingPct: 74,
    },
  };

  it('validates recommendation ID and title completeness', () => {
    expect(sampleCard.recommendationId).toBeDefined();
    expect(sampleCard.title).toContain('Corsi-Rosenthal');
    expect(sampleCard.category).toBe('indoor_iaq_hack');
  });

  it('validates urgency level and target exposure window', () => {
    expect(sampleCard.actionUrgency).toBe('immediate');
    expect(sampleCard.targetTimeWindow).toContain('Nocturnal Inversion');
  });

  it('asserts direct mathematical impact metrics are fully populated', () => {
    const impact = sampleCard.directImpact;
    expect(impact.indoorPm25ReductionPct).toBe(91);
    expect(impact.avoidedPersonalDoseUg).toBe(312);
    expect(impact.communityEmissionCutKgCo2e).toBe(1.4);
    expect(impact.statutoryGrapAlignment).toBe('GRAP IV');
  });

  it('validates step-by-step action instructions contain minimum 3 steps', () => {
    expect(sampleCard.actionSteps.length).toBeGreaterThanOrEqual(3);
    expect(sampleCard.actionSteps[0]).toContain('MERV-13');
  });

  it('validates scientific CoT rationale explains aerosol physics mechanism', () => {
    expect(sampleCard.scientificRationale).toContain('CADR of 480 m³/h');
    expect(sampleCard.scientificRationale).toContain('air changes/hour');
  });

  it('verifies low-cost community alternative hack under ₹1,500', () => {
    expect(sampleCard.lowCostAlternativeHack).toBeDefined();
    expect(sampleCard.lowCostAlternativeHack?.estimatedCostInr).toBeLessThanOrEqual(1500);
    expect(sampleCard.lowCostAlternativeHack?.effectivenessRatingPct).toBeGreaterThan(60);
  });
});
