import { describe, expect, it } from 'vitest';
import { GrapStageClassifier } from '../../domain/air-quality/GrapStageClassifier';

describe('GrapStageClassifier', () => {
  describe('classifyStage', () => {
    it('returns NONE for AQI <= 200', () => {
      const stage = GrapStageClassifier.classifyStage(150);
      expect(stage.stage).toBe('NONE');
    });

    it('returns STAGE_I for AQI between 201 and 300', () => {
      const stage = GrapStageClassifier.classifyStage(250);
      expect(stage.stage).toBe('STAGE_I');
      expect(stage.title).toContain('Stage I');
      expect(stage.civicAndSchoolDirectives[0]).toContain('ban on open burning');
    });

    it('returns STAGE_II for AQI between 301 and 400', () => {
      const stage = GrapStageClassifier.classifyStage(365);
      expect(stage.stage).toBe('STAGE_II');
      expect(stage.industrialDirectives[0]).toContain('Diesel Generator (DG) sets');
    });

    it('returns STAGE_III for AQI between 401 and 450', () => {
      const stage = GrapStageClassifier.classifyStage(425);
      expect(stage.stage).toBe('STAGE_III');
      expect(stage.vehicularRestrictions[0]).toContain('BS-III Petrol and BS-IV Diesel');
      expect(stage.industrialDirectives[0]).toContain('Construction & Demolition');
    });

    it('returns STAGE_IV for AQI > 450', () => {
      const stage = GrapStageClassifier.classifyStage(485);
      expect(stage.stage).toBe('STAGE_IV');
      expect(stage.vehicularRestrictions[0]).toContain('entry of non-essential commercial diesel trucks');
      expect(stage.civicAndSchoolDirectives[1]).toContain('50% Work-From-Home');
    });
  });

  describe('isSchoolClosureMandated', () => {
    it('mandates primary school online shift under Stage III (AQI >= 401)', () => {
      const result = GrapStageClassifier.isSchoolClosureMandated(415);
      expect(result.closureRequired).toBe(true);
      expect(result.gradesAffected).toContain('Primary classes Nursery through Grade V');
    });

    it('mandates all school online shift under Stage IV (AQI > 450)', () => {
      const result = GrapStageClassifier.isSchoolClosureMandated(465);
      expect(result.closureRequired).toBe(true);
      expect(result.gradesAffected).toContain('All classes up to Grade IX and Grade XI');
    });

    it('allows physical classes under AQI <= 400', () => {
      const result = GrapStageClassifier.isSchoolClosureMandated(350);
      expect(result.closureRequired).toBe(false);
    });
  });

  describe('isDieselCarBanned', () => {
    it('bans BS-IV diesel cars when AQI >= 401', () => {
      expect(GrapStageClassifier.isDieselCarBanned(420, 'BS-IV')).toBe(true);
      expect(GrapStageClassifier.isDieselCarBanned(420, 'BS-III')).toBe(true);
    });

    it('exempts BS-VI clean diesel cars under Stage III/IV', () => {
      expect(GrapStageClassifier.isDieselCarBanned(420, 'BS-VI')).toBe(false);
      expect(GrapStageClassifier.isDieselCarBanned(480, 'BS-VI')).toBe(false);
    });

    it('permits all vehicles when AQI <= 400', () => {
      expect(GrapStageClassifier.isDieselCarBanned(380, 'BS-IV')).toBe(false);
    });
  });
});
