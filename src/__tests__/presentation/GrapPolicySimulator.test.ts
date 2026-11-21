import { describe, it, expect } from 'vitest';
import {
  calculateAirshedCurbsImpact,
  generateRwaCharterText,
  CityCurbsState,
} from '@/presentation/components/sandbox/GrapPolicySimulator';

describe('GrapPolicySimulator Mathematical & Policy Invariants', () => {
  const baselineAqi = 465; // Severe+ Emergency (GRAP Stage IV)

  const defaultCurbs: CityCurbsState = {
    oddEvenVehicularPct: 0,
    cdDustMoratoriumPct: 0,
    nightHeatingElectricPct: 0,
    mistingCannonsCount: 0,
    inductionCookingPct: 0,
  };

  it('returns zero particulate and carbon abatement when all curbs are inactive', () => {
    const result = calculateAirshedCurbsImpact(baselineAqi, defaultCurbs);

    expect(result.avoidedPm25TonsPerDay).toBe(0);
    expect(result.avoidedCo2eTonsPerDay).toBe(0);
    expect(result.projectedAqiDrop).toBe(0);
    expect(result.simulatedAqi).toBe(465);
    expect(result.baselineStage).toBe('STAGE_IV');
    expect(result.simulatedStage).toBe('STAGE_IV');
    expect(result.isDeescalated).toBe(false);
  });

  it('calculates 50% Odd-Even private car rationing impact', () => {
    const curbs: CityCurbsState = { ...defaultCurbs, oddEvenVehicularPct: 50 };
    const result = calculateAirshedCurbsImpact(baselineAqi, curbs);

    expect(result.avoidedPm25TonsPerDay).toBeCloseTo(2.48, 1);
    expect(result.avoidedCo2eTonsPerDay).toBeGreaterThanOrEqual(4900);
    expect(result.projectedAqiDrop).toBeGreaterThan(8);
  });

  it('calculates 100% C&D dust moratorium impact', () => {
    const curbs: CityCurbsState = { ...defaultCurbs, cdDustMoratoriumPct: 100 };
    const result = calculateAirshedCurbsImpact(baselineAqi, curbs);

    expect(result.avoidedPm25TonsPerDay).toBe(8.5);
    expect(result.avoidedCo2eTonsPerDay).toBe(450);
  });

  it('calculates 100% night guard clean electric heating transition', () => {
    const curbs: CityCurbsState = { ...defaultCurbs, nightHeatingElectricPct: 100 };
    const result = calculateAirshedCurbsImpact(baselineAqi, curbs);

    expect(result.avoidedPm25TonsPerDay).toBe(6.38);
    expect(result.avoidedCo2eTonsPerDay).toBe(480);
  });

  it('calculates misting cannons with pump energy carbon offset', () => {
    const curbs: CityCurbsState = { ...defaultCurbs, mistingCannonsCount: 100 };
    const result = calculateAirshedCurbsImpact(baselineAqi, curbs);

    expect(result.avoidedPm25TonsPerDay).toBe(1.2);
    expect(result.avoidedCo2eTonsPerDay).toBe(-8);
  });

  it('calculates 100% roadside induction cooking transition', () => {
    const curbs: CityCurbsState = { ...defaultCurbs, inductionCookingPct: 100 };
    const result = calculateAirshedCurbsImpact(baselineAqi, curbs);

    expect(result.avoidedPm25TonsPerDay).toBe(14.88);
    expect(result.avoidedCo2eTonsPerDay).toBe(2088);
  });

  it('de-escalates airshed from Stage IV (Severe+) to Stage II (Very Poor) under collective curbs', () => {
    const collectiveCurbs: CityCurbsState = {
      oddEvenVehicularPct: 50,
      cdDustMoratoriumPct: 80,
      nightHeatingElectricPct: 80,
      mistingCannonsCount: 80,
      inductionCookingPct: 70,
    };

    const result = calculateAirshedCurbsImpact(baselineAqi, collectiveCurbs);

    expect(result.avoidedPm25TonsPerDay).toBeGreaterThan(23.0);
    expect(result.projectedAqiDrop).toBeGreaterThanOrEqual(90);
    expect(result.simulatedAqi).toBeLessThanOrEqual(375);
    expect(result.baselineStage).toBe('STAGE_IV');
    expect(result.simulatedStage).toBe('STAGE_II');
    expect(result.isDeescalated).toBe(true);
  });

  it('generates customized RWA Clean Air Action Charter text with statutory pledge', () => {
    const collectiveCurbs: CityCurbsState = {
      oddEvenVehicularPct: 40,
      cdDustMoratoriumPct: 100,
      nightHeatingElectricPct: 90,
      mistingCannonsCount: 50,
      inductionCookingPct: 50,
    };
    const impact = calculateAirshedCurbsImpact(baselineAqi, collectiveCurbs);
    const charter = generateRwaCharterText('Vasant Kunj Sector C RWA', collectiveCurbs, impact);

    expect(charter).toContain('Vasant Kunj Sector C RWA');
    expect(charter).toContain('Adoption Under Statutory CAQM GRAP Directive');
    expect(charter).toContain('VEHICULAR RATIONING: 40%');
    expect(charter).toContain('SECURITY HEATING: 90%');
    expect(charter).toContain('Constitution of India, Art. 21');
  });
});
