import { GrapStageClassifier } from '../../domain/air-quality/GrapStageClassifier';
import { CommunityAvoidedEmissionsCalculator } from '../../domain/routines/CommunityAvoidedEmissionsCalculator';
import { IndoorAerosolPhysics, IndoorAerosolResult } from '../../domain/routines/IndoorAerosolPhysics';
import { AvoidedEmissionsResult } from '../../domain/routines/types';
import {
  CalculateInterventionImpactRequestDto,
  CommunityEmissionsDto,
  CookingInterventionInputDto,
  DustMistingInterventionInputDto,
  GrapComplianceAssessmentDto,
  HeatingInterventionInputDto,
  IaqImpactDto,
  ImpactCalculationResultDto,
  TransitShiftInputDto,
} from '../dtos/ImpactCalculationDto';

export class CalculateInterventionImpactUseCase {
  public execute(request: CalculateInterventionImpactRequestDto): ImpactCalculationResultDto {
    const baselineAqi = Math.max(0, request.baselineAqi);
    const baselinePm25 = Math.max(0, request.baselinePm25UgM3);
    const roomVolume = Math.max(10, request.roomVolumeM3 ?? 50);

    const iaq = this.computeIaqImpact(baselinePm25, roomVolume, request);
    const communityEmissions = this.computeCommunityEmissions(request);
    const grap = this.evaluateGrapCompliance(baselineAqi, request);

    return {
      iaq,
      communityEmissions,
      grap,
      calculatedAt: new Date().toISOString(),
    };
  }

  private resolvePurifierCadr(choice?: string): number {
    if (choice === 'corsi_rosenthal_merv13') return IndoorAerosolPhysics.CORSI_ROSENTHAL_CADR_M3_H;
    if (choice === 'commercial_hepa') return IndoorAerosolPhysics.COMMERCIAL_HEPA_CADR_M3_H;
    return 0;
  }

  private calculateBaselineIndoorEquilibrium(
    baselinePm25: number,
    roomVolume: number,
    req: CalculateInterventionImpactRequestDto
  ): IndoorAerosolResult {
    const isSealed = req.housingType === 'sealed_apartment';
    const isCross = req.housingType === 'cross_ventilated';
    const baseAer = isSealed ? 0.5 : isCross ? 2.2 : 1.2;
    const baseP = isSealed ? 0.45 : isCross ? 1.0 : 0.85;
    const indoorSource = req.indoorIncenseOrFumesPresent ? 300 : 0;

    return IndoorAerosolPhysics.calculateEquilibrium({
      outdoorPm25UgM3: baselinePm25,
      roomVolumeM3: roomVolume,
      airExchangeRatePerHr: baseAer,
      penetrationFactor: baseP,
      purifierCadrM3H: 0,
      indoorSourceRateUgH: indoorSource,
    });
  }

  private calculateOptimizedIndoorEquilibrium(
    baselinePm25: number,
    roomVolume: number,
    req: CalculateInterventionImpactRequestDto,
    cadr: number
  ): IndoorAerosolResult {
    const isSealed = req.housingType === 'sealed_apartment';
    const isCross = req.housingType === 'cross_ventilated';
    const baseAer = isSealed ? 0.5 : isCross ? 2.2 : 1.2;
    const baseP = isSealed ? 0.45 : isCross ? 1.0 : 0.85;

    const optAer = req.weatherstrippingApplied ? Math.max(0.35, baseAer - 0.55) : baseAer;
    const optP = req.weatherstrippingApplied ? Math.max(0.25, baseP - 0.4) : baseP;

    return IndoorAerosolPhysics.calculateEquilibrium({
      outdoorPm25UgM3: baselinePm25,
      roomVolumeM3: roomVolume,
      airExchangeRatePerHr: optAer,
      penetrationFactor: optP,
      purifierCadrM3H: cadr,
      indoorSourceRateUgH: 0,
    });
  }

  private computeIaqImpact(
    baselinePm25: number,
    roomVolume: number,
    req: CalculateInterventionImpactRequestDto
  ): IaqImpactDto {
    const cadr = this.resolvePurifierCadr(req.purifierChoice);
    const baseEq = this.calculateBaselineIndoorEquilibrium(baselinePm25, roomVolume, req);
    const optEq = this.calculateOptimizedIndoorEquilibrium(baselinePm25, roomVolume, req, cadr);

    const delta = Math.max(0, Number((baseEq.equilibriumIndoorPm25UgM3 - optEq.equilibriumIndoorPm25UgM3).toFixed(1)));
    const reductionPct = baseEq.equilibriumIndoorPm25UgM3 > 0
      ? Number(((delta / baseEq.equilibriumIndoorPm25UgM3) * 100).toFixed(1))
      : 0;

    return {
      baselineIndoorPm25UgM3: baseEq.equilibriumIndoorPm25UgM3,
      optimizedIndoorPm25UgM3: optEq.equilibriumIndoorPm25UgM3,
      indoorPm25ReductionUgM3: delta,
      indoorPm25ReductionPct: reductionPct,
      cadrM3H: cadr,
      effectiveAirChangesPerHour: optEq.effectiveAirChangesPerHour,
      halfLifeClearingMins: optEq.timeToReachHalfConcentrationMins,
      indoorOutdoorRatio: optEq.indoorOutdoorRatio,
    };
  }

  private calculateTransitDelta(shift?: TransitShiftInputDto): AvoidedEmissionsResult | null {
    if (!shift || shift.distanceKm <= 0) return null;
    return CommunityAvoidedEmissionsCalculator.calculateTransitShift(shift.modeFrom, shift.distanceKm, shift.modeTo);
  }

  private calculateCleanHeatingDelta(heating?: HeatingInterventionInputDto): AvoidedEmissionsResult | null {
    if (!heating || heating.biomassKgPrevented <= 0) return null;
    return CommunityAvoidedEmissionsCalculator.calculateCleanNightShelterHeating(
      heating.biomassKgPrevented,
      heating.electricHeaterHours ?? 8
    );
  }

  private calculateInductionCookingDelta(cooking?: CookingInterventionInputDto): AvoidedEmissionsResult | null {
    if (!cooking || cooking.mealsShiftedToInduction <= 0) return null;
    return CommunityAvoidedEmissionsCalculator.calculateInductionCookingShift(cooking.mealsShiftedToInduction);
  }

  private calculateDustMistingDelta(dust?: DustMistingInterventionInputDto): AvoidedEmissionsResult | null {
    if (!dust || dust.areaTreatedM2 <= 0) return null;
    return CommunityAvoidedEmissionsCalculator.calculateDustMistingSuppression(
      dust.areaTreatedM2,
      dust.dailyPasses ?? 2
    );
  }

  private computeCommunityEmissions(req: CalculateInterventionImpactRequestDto): CommunityEmissionsDto {
    const transit = this.calculateTransitDelta(req.transitShift);
    const heating = this.calculateCleanHeatingDelta(req.heatingIntervention);
    const cooking = this.calculateInductionCookingDelta(req.cookingIntervention);
    const dustMisting = this.calculateDustMistingDelta(req.dustMistingIntervention);

    const results = [transit, heating, cooking, dustMisting].filter((r): r is AvoidedEmissionsResult => r !== null);
    const avoidedPm25 = results.reduce((acc, r) => acc + r.avoidedPm25Grams, 0);
    const avoidedPm10 = results.reduce((acc, r) => acc + r.avoidedPm10Grams, 0);
    const avoidedCo2e = results.reduce((acc, r) => acc + r.avoidedCo2eKg, 0);

    return {
      avoidedPm25Grams: Number(avoidedPm25.toFixed(2)),
      avoidedPm10Grams: Number(avoidedPm10.toFixed(2)),
      avoidedCo2eKg: Number(avoidedCo2e.toFixed(2)),
      breakdown: { transit, heating, cooking, dustMisting },
      narrativeSummaries: results.map((r) => r.narrativeSummary),
    };
  }

  private evaluateGrapCompliance(
    baselineAqi: number,
    req: CalculateInterventionImpactRequestDto
  ): GrapComplianceAssessmentDto {
    const stageRule = GrapStageClassifier.classifyStage(baselineAqi);
    const schoolStatus = GrapStageClassifier.isSchoolClosureMandated(baselineAqi);

    let isVehicleCompliant = true;
    if (stageRule.stage === 'STAGE_III' || stageRule.stage === 'STAGE_IV') {
      if (req.transitShift?.modeFrom === 'solo_diesel_car' && req.transitShift?.modeTo === 'carpool') {
        isVehicleCompliant = false; // BS-IV diesel banned in Stage III/IV even if carpooled
      }
    }

    const isHeatingCompliant = !(stageRule.stage !== 'NONE' && !req.heatingIntervention);

    return {
      currentStage: stageRule.stage,
      currentStageTitle: stageRule.title,
      isVehicleCompliant,
      isHeatingCompliant,
      isSchoolClosureActive: schoolStatus.closureRequired,
      schoolAffectedGrades: schoolStatus.gradesAffected,
      suggestedCitizenActions: stageRule.citizenActionDirectives,
    };
  }
}
