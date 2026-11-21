import { DiurnalInversionModel } from '../../domain/air-quality/DiurnalInversionModel';
import { DiurnalInversionData } from '../../domain/air-quality/types';
import { VulnerabilityMatrix } from '../../domain/persona/VulnerabilityMatrix';
import { InhalationDoseCalculator } from '../../domain/routines/InhalationDoseCalculator';
import {
  ActivityCategory,
  ActivityExertionLevel,
  MicroenvironmentType,
  ProtectionTier,
} from '../../domain/routines/types';
import {
  OptimizedSlotDto,
  OptimizeDailyRoutineRequestDto,
  PlannedActivityInputDto,
  RoutineOptimizationResultDto,
  WindowAdvisoryDto,
} from '../dtos/RoutineOptimizationDto';
import { InvalidPersonaConfigurationError } from '../errors/InvalidPersonaConfigurationError';

interface SlotRecommendationPlan {
  isShifted: boolean;
  recExertion: ActivityExertionLevel;
  recProtection: ProtectionTier;
  recMicro: MicroenvironmentType;
  note: string;
}

interface SlotDoseCalculation {
  outdoorPm25: number;
  effectiveOptPm25: number;
  baseDose: number;
  optDose: number;
}

export class OptimizeDailyRoutineUseCase {
  public execute(request: OptimizeDailyRoutineRequestDto): RoutineOptimizationResultDto {
    this.validateRequest(request);
    const profile = request.familyProfile;
    const household = VulnerabilityMatrix.assessHousehold(profile);
    const diurnal = request.diurnalProfile ?? DiurnalInversionModel.generate24HourProfile();
    const planned = request.plannedActivities ?? this.buildDefaultSchedule();

    const slots = diurnal.map((point) => {
      const act = planned.find((p) => p.scheduledHour === point.hour) ?? this.getFallbackActivity(point.hour);
      return this.optimizeSlot(act, point, household.housingPenetrationFactor, household.hasVulnerableDemographic, request.basePm25);
    });

    const doses = this.aggregateDoses(slots);

    return {
      profileId: profile.id,
      familyName: profile.familyName,
      highestVulnerabilityScore: household.highestIndividualScore,
      hasVulnerableMembers: household.hasVulnerableDemographic,
      morningInversionDangerWindow: this.createMorningAdvisory(diurnal, request.basePm25),
      afternoonConvectiveDispersionWindow: this.createAfternoonAdvisory(diurnal, request.basePm25),
      slots,
      totalBaselineDoseUg: Number(doses.baselineSum.toFixed(2)),
      totalOptimizedDoseUg: Number(doses.optimizedSum.toFixed(2)),
      totalAvoidedDoseUg: doses.avoidedSum,
      avoidedDosePercentage: doses.avoidedPct,
      equivalentCigarettesAvoided: doses.cigarettes,
      generatedAt: new Date().toISOString(),
    };
  }

  private aggregateDoses(slots: OptimizedSlotDto[]) {
    const baselineSum = slots.reduce((acc, s) => acc + s.baselineInhaledDoseUg, 0);
    const optimizedSum = slots.reduce((acc, s) => acc + s.optimizedInhaledDoseUg, 0);
    const avoidedSum = Math.max(0, Number((baselineSum - optimizedSum).toFixed(2)));
    const avoidedPct = baselineSum > 0 ? Number(((avoidedSum / baselineSum) * 100).toFixed(1)) : 0;
    const cigarettes = Number((avoidedSum / InhalationDoseCalculator.CIGARETTE_EQUIVALENCE_UG).toFixed(2));
    return { baselineSum, optimizedSum, avoidedSum, avoidedPct, cigarettes };
  }

  private validateRequest(request: OptimizeDailyRoutineRequestDto): void {
    if (!request.familyProfile || !request.familyProfile.members || request.familyProfile.members.length === 0) {
      throw new InvalidPersonaConfigurationError('Family profile must contain at least one member', {
        fieldName: 'familyProfile.members',
      });
    }
    if (request.basePm25 < 0 || isNaN(request.basePm25)) {
      throw new InvalidPersonaConfigurationError('Base PM2.5 must be a non-negative number', {
        fieldName: 'basePm25',
      });
    }
    if (request.diurnalProfile && (!Array.isArray(request.diurnalProfile) || request.diurnalProfile.length !== 24)) {
      throw new InvalidPersonaConfigurationError('Diurnal profile, if provided, must contain exactly 24 hourly data points', {
        fieldName: 'diurnalProfile',
      });
    }
  }

  private resolveSlotRecommendation(
    act: PlannedActivityInputDto,
    point: DiurnalInversionData,
    hasVulnerable: boolean
  ): SlotRecommendationPlan {
    const isMorningDanger = point.hour >= 6 && point.hour <= 9;
    const isCommute = act.activityCategory === 'outdoor_commute' || act.microenvironment === 'transit_vehicle';

    if (isMorningDanger && act.activityCategory === 'outdoor_exercise') {
      return { isShifted: true, recExertion: 'sedentary', recMicro: 'indoor_home', recProtection: 'none', note: 'Morning exercise shifted indoors to avoid nocturnal inversion lid particulate trapping.' };
    }

    let recProtection: ProtectionTier = act.protection;
    let note = point.hour >= 12 && point.hour <= 15 && act.isFlexibleTime
      ? 'Afternoon convective dispersion window: safe for essential ventilation & errands.'
      : 'Routine maintained.';

    if (isMorningDanger && (act.microenvironment === 'outdoor' || isCommute)) {
      recProtection = 'n95_ffp2';
      note = 'Unavoidable morning exposure: N95/FFP2 respirator protection mandated.';
    } else if (hasVulnerable && (act.microenvironment === 'outdoor' || isCommute) && recProtection === 'none') {
      recProtection = 'n95_ffp2';
    }

    return { isShifted: false, recExertion: act.exertion, recProtection, recMicro: act.microenvironment, note };
  }

  private computeSlotDoses(
    act: PlannedActivityInputDto,
    point: DiurnalInversionData,
    plan: SlotRecommendationPlan,
    housingPenetration: number,
    basePm25: number
  ): SlotDoseCalculation {
    const outdoorPm25 = Number((basePm25 * point.scalingFactor).toFixed(1));
    const effBase = this.resolveMicroenvironmentPm25(outdoorPm25, act.microenvironment, housingPenetration);
    const effOpt = this.resolveMicroenvironmentPm25(outdoorPm25, plan.recMicro, housingPenetration);

    const baseDose = InhalationDoseCalculator.calculateDose({
      ambientPm25UgM3: effBase, durationHours: act.durationHours, exertion: act.exertion, protection: act.protection,
    }).actualInhaledDoseUg;

    const optDose = InhalationDoseCalculator.calculateDose({
      ambientPm25UgM3: effOpt, durationHours: act.durationHours, exertion: plan.recExertion, protection: plan.recProtection,
    }).actualInhaledDoseUg;

    return { outdoorPm25, effectiveOptPm25: effOpt, baseDose, optDose };
  }

  private optimizeSlot(
    act: PlannedActivityInputDto,
    point: DiurnalInversionData,
    housingPenetration: number,
    hasVulnerable: boolean,
    basePm25: number
  ): OptimizedSlotDto {
    const plan = this.resolveSlotRecommendation(act, point, hasVulnerable);
    const doses = this.computeSlotDoses(act, point, plan, housingPenetration, basePm25);
    const timeWindowLabel = `${String(point.hour).padStart(2, '0')}:00 - ${String((point.hour + 1) % 24).padStart(2, '0')}:00`;
    const avoidedDoseUg = Math.max(0, Number((doses.baseDose - doses.optDose).toFixed(2)));

    return {
      hour: point.hour,
      timeWindowLabel,
      activityTitle: act.title,
      activityCategory: act.activityCategory,
      microenvironment: plan.recMicro,
      safetyRating: point.recommendedOutdoorActivity,
      isShifted: plan.isShifted,
      originalHour: plan.isShifted ? act.scheduledHour : undefined,
      baselineExertion: act.exertion,
      recommendedExertion: plan.recExertion,
      baselineProtection: act.protection,
      recommendedProtection: plan.recProtection,
      outdoorPm25: doses.outdoorPm25,
      effectivePm25: doses.effectiveOptPm25,
      baselineInhaledDoseUg: doses.baseDose,
      optimizedInhaledDoseUg: doses.optDose,
      avoidedDoseUg,
      recommendationNote: plan.note,
    };
  }

  private resolveMicroenvironmentPm25(outdoorPm25: number, micro: MicroenvironmentType, housingP: number): number {
    switch (micro) {
      case 'indoor_home': return Number((outdoorPm25 * housingP).toFixed(1));
      case 'indoor_office': return Number((outdoorPm25 * 0.45).toFixed(1));
      case 'transit_vehicle': return Number((outdoorPm25 * 0.85).toFixed(1));
      case 'outdoor':
      default: return outdoorPm25;
    }
  }

  private createMorningAdvisory(diurnal: DiurnalInversionData[], basePm25: number): WindowAdvisoryDto {
    const morningPoints = diurnal.filter((d) => d.hour >= 6 && d.hour <= 9);
    const avgH = Math.round(morningPoints.reduce((acc, p) => acc + p.mixingHeightMeters, 0) / (morningPoints.length || 1));
    const avgPm = Number((morningPoints.reduce((acc, p) => acc + p.scalingFactor * basePm25, 0) / (morningPoints.length || 1)).toFixed(1));

    return {
      window: '06:00 AM - 09:30 AM (Radiation Inversion Trap)',
      isRestricted: true,
      mixingHeightMeters: avgH,
      averagePm25: avgPm,
      advisoryTitle: 'Severe Morning Inversion Warning',
      rationale: 'Thermal boundary layer is compressed (<120m) with near-calm winds, trapping vehicular combustion and biomass smoke near breathing height.',
      actionProtocol: [
        'Cancel outdoor morning walks, jogging, and school sports assemblies.',
        'Seal bedroom windows and maintain indoor air purifiers on high.',
        'Equip all necessary morning commuters with certified N95/FFP2 respirators.',
      ],
    };
  }

  private createAfternoonAdvisory(diurnal: DiurnalInversionData[], basePm25: number): WindowAdvisoryDto {
    const afternoonPoints = diurnal.filter((d) => d.hour >= 12 && d.hour <= 15);
    const avgH = Math.round(afternoonPoints.reduce((acc, p) => acc + p.mixingHeightMeters, 0) / (afternoonPoints.length || 1));
    const avgPm = Number((afternoonPoints.reduce((acc, p) => acc + p.scalingFactor * basePm25, 0) / (afternoonPoints.length || 1)).toFixed(1));

    return {
      window: '12:30 PM - 03:30 PM (Peak Convective Dispersion)',
      isRestricted: false,
      mixingHeightMeters: avgH,
      averagePm25: avgPm,
      advisoryTitle: 'Optimal Convective Dispersion Window',
      rationale: 'Solar thermal heating expands the atmospheric mixing height to 1,200m–1,400m and wind speeds increase, maximizing volumetric smoke dilution.',
      actionProtocol: [
        'Conduct necessary outdoor errands, grocery shopping, and travel during this window.',
        'Briefly aerate interior spaces if outdoor AQI is moderate or if mechanical filters are purging.',
        'Schedule safe outdoor walks for seniors and children exclusively during these hours.',
      ],
    };
  }

  private buildDefaultSchedule(): PlannedActivityInputDto[] {
    const defaultActs: PlannedActivityInputDto[] = [];
    for (let h = 0; h < 24; h++) {
      if (h >= 0 && h < 6) {
        defaultActs.push({ id: `slot-${h}`, title: 'Night Sleep', scheduledHour: h, durationHours: 1, activityCategory: 'indoor_rest', exertion: 'rest', protection: 'none', microenvironment: 'indoor_home' });
      } else if (h === 6) {
        defaultActs.push({ id: `slot-${h}`, title: 'Morning Walk / Jog', scheduledHour: h, durationHours: 1, activityCategory: 'outdoor_exercise', exertion: 'brisk_walk', protection: 'none', microenvironment: 'outdoor', isFlexibleTime: true });
      } else if (h === 7) {
        defaultActs.push({ id: `slot-${h}`, title: 'Breakfast & Routine', scheduledHour: h, durationHours: 1, activityCategory: 'indoor_rest', exertion: 'sedentary', protection: 'none', microenvironment: 'indoor_home' });
      } else if (h === 8) {
        defaultActs.push({ id: `slot-${h}`, title: 'Morning Commute', scheduledHour: h, durationHours: 1, activityCategory: 'outdoor_commute', exertion: 'light_walk', protection: 'none', microenvironment: 'transit_vehicle' });
      } else if (h >= 9 && h < 13) {
        defaultActs.push({ id: `slot-${h}`, title: 'Desk Work', scheduledHour: h, durationHours: 1, activityCategory: 'office_work', exertion: 'sedentary', protection: 'none', microenvironment: 'indoor_office' });
      } else if (h === 13) {
        defaultActs.push({ id: `slot-${h}`, title: 'Lunch & Outdoor Errand', scheduledHour: h, durationHours: 1, activityCategory: 'errand', exertion: 'light_walk', protection: 'none', microenvironment: 'outdoor', isFlexibleTime: true });
      } else if (h >= 14 && h < 18) {
        defaultActs.push({ id: `slot-${h}`, title: 'Afternoon Work', scheduledHour: h, durationHours: 1, activityCategory: 'office_work', exertion: 'sedentary', protection: 'none', microenvironment: 'indoor_office' });
      } else if (h === 18) {
        defaultActs.push({ id: `slot-${h}`, title: 'Evening Commute', scheduledHour: h, durationHours: 1, activityCategory: 'outdoor_commute', exertion: 'light_walk', protection: 'none', microenvironment: 'transit_vehicle' });
      } else {
        defaultActs.push({ id: `slot-${h}`, title: 'Evening Rest / Dinner', scheduledHour: h, durationHours: 1, activityCategory: 'indoor_rest', exertion: 'sedentary', protection: 'none', microenvironment: 'indoor_home' });
      }
    }
    return defaultActs;
  }

  private getFallbackActivity(hour: number): PlannedActivityInputDto {
    return {
      id: `slot-fb-${hour}`,
      title: 'Rest',
      scheduledHour: hour,
      durationHours: 1,
      activityCategory: 'indoor_rest',
      exertion: 'sedentary',
      protection: 'none',
      microenvironment: 'indoor_home',
    };
  }
}
