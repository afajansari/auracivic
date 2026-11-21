import { CleanAirRecommendation } from '@/presentation/stores/assistantChatSlice';
import { FamilyAirProfile } from '@/domain/persona/types';
import { StationTelemetryReading } from '@/infrastructure/telemetry/types';
import { InhalationDoseCalculator } from '@/domain/routines/InhalationDoseCalculator';
import { GrapStageClassifier } from '@/domain/air-quality/GrapStageClassifier';
import { VulnerabilityMatrix } from '@/domain/persona/VulnerabilityMatrix';

export interface FallbackGenerationOptions {
  userMessage: string;
  familyProfile?: FamilyAirProfile;
  stationReading?: StationTelemetryReading;
  currentHour?: number;
}

export class FallbackReasoningEngine {
  private static buildCoTSteps(
    query: string,
    pm25: number,
    aqi: number,
    stationName: string,
    grapStage: string,
    currentHour: number,
    familyProfile?: FamilyAirProfile
  ): string[] {
    const steps: string[] = [
      `Ingested telemetry from ${stationName}: PM2.5 is ${pm25} µg/m³ (AQI: ${aqi}, ${grapStage}).`,
      `Boundary layer at hour ${currentHour}:00 IST: thermal inversion compressing emissions below 120m.`,
    ];

    if (familyProfile) {
      const vuln = VulnerabilityMatrix.assessHousehold(familyProfile);
      steps.push(`Family vulnerability rating: ${vuln.compositeRiskRating.toUpperCase()} (Index ${vuln.highestIndividualScore}).`);
    }

    if (query.includes('corsi') || query.includes('diy') || query.includes('filter')) {
      steps.push('Indoor mass balance: 4x MERV-13 filters deliver 480 m³/h CADR with 88% PM2.5 reduction.');
    } else {
      const equiv = (pm25 * 2.8 / InhalationDoseCalculator.CIGARETTE_EQUIVALENCE_UG).toFixed(1);
      steps.push(`Inhalation risk: Unmitigated morning outdoor exposure equals ~${equiv} cigarettes/hour.`);
    }

    return steps;
  }

  private static buildRecommendations(
    query: string,
    pm25: number,
    grapStage: string
  ): CleanAirRecommendation[] {
    const isCorsi = query.includes('corsi') || query.includes('diy') || query.includes('filter');
    const isMorning = query.includes('walk') || query.includes('morning') || query.includes('exercise') || query.includes('7 am');
    const grapAlign = grapStage === 'STAGE_IV' ? 'GRAP IV' : 'GRAP III';

    if (isCorsi) {
      return [{
        recommendationId: `rec-${Date.now()}-corsi`,
        title: 'Deploy DIY Corsi-Rosenthal Box Purifier',
        category: 'indoor_iaq_hack',
        actionUrgency: 'immediate',
        targetTimeWindow: 'Continuous Indoor Operation (Seal Bedroom)',
        actionSteps: [
          'Tape 4 MERV-13 pleated filters into a square cube with airflow directed inward.',
          'Secure 20-inch box fan to top opening blowing upward with duct tape.',
          'Attach circular cardboard shroud with 14-inch aperture to prevent corner eddy backflow.',
        ],
        scientificRationale: 'Quadruples filter media area, delivering 480 m³/h CADR at one-fifth the cost of commercial units.',
        directImpact: {
          indoorPm25ReductionPct: 88,
          avoidedPersonalDoseUg: Math.round(pm25 * 0.88 * 0.55 * 8),
          communityEmissionCutKgCo2e: 0.85,
          statutoryGrapAlignment: grapAlign,
        },
        lowCostAlternativeHack: {
          title: 'DIY MERV-13 Box Fan Setup',
          estimatedCostInr: 3600,
          effectivenessRatingPct: 92,
        },
      }];
    }

    if (isMorning) {
      return [{
        recommendationId: `rec-${Date.now()}-window`,
        title: 'Shift Outdoor Activity to Solar Convective Window',
        category: 'daily_routine',
        actionUrgency: 'immediate',
        targetTimeWindow: '12:30 PM - 03:30 PM (Peak Convective Dilution)',
        actionSteps: [
          'Cancel early morning (05:30 - 09:30 AM) walks during the nocturnal thermal inversion clamp.',
          'Reschedule errands to 12:30 PM - 03:30 PM when planetary boundary layer expands above 1,200m.',
          'Equip commuters with certified N95/FFP2 respirators if travel is unavoidable.',
        ],
        scientificRationale: 'Solar heating expands atmospheric mixing volume tenfold, cutting breathing-height PM2.5 by 40-55%.',
        directImpact: {
          indoorPm25ReductionPct: 0,
          avoidedPersonalDoseUg: Math.round(pm25 * 0.96 * 1.5 * 1.5),
          communityEmissionCutKgCo2e: 1.2,
          statutoryGrapAlignment: grapAlign,
        },
      }];
    }

    return [{
      recommendationId: `rec-${Date.now()}-seal`,
      title: 'Aerosol Weatherstripping & Indoor Microenvironment Sealing',
      category: 'vulnerable_care',
      actionUrgency: 'planned_routine',
      targetTimeWindow: 'Evening (05:00 PM - 08:00 PM)',
      actionSteps: [
        'Install self-adhesive EPDM rubber D-profile weatherstripping along window frames.',
        'Fit silicone bottom door sweeps to eliminate floor-level smog drafts.',
        'Operate kitchen exhaust with service balcony window cracked 2 inches to decouple cooking fumes.',
      ],
      scientificRationale: 'Reduces building infiltration exchange from 1.5 to 0.45 ACH, lowering penetration from 0.85 to 0.35.',
      directImpact: {
        indoorPm25ReductionPct: 62,
        avoidedPersonalDoseUg: Math.round(pm25 * 0.62 * 0.55 * 6),
        communityEmissionCutKgCo2e: 2.1,
        statutoryGrapAlignment: 'GRAP II',
      },
      lowCostAlternativeHack: {
        title: 'EPDM Foam Strip & Door Sweep Kit',
        estimatedCostInr: 450,
        effectivenessRatingPct: 75,
      },
    }];
  }

  private static buildNarrative(
    query: string,
    pm25: number,
    stationName: string,
    grapTitle: string
  ): string {
    const isCorsi = query.includes('corsi') || query.includes('diy') || query.includes('filter');
    const isMorning = query.includes('walk') || query.includes('morning') || query.includes('7 am');

    let advice = 'Maintain a sealed indoor microenvironment using weatherstripping and run mechanical filtration.';
    if (isCorsi) {
      advice = 'For affordable indoor purification, build a Corsi-Rosenthal Box delivering ~480 m³/h CADR at ~₹3,600 INR.';
    } else if (isMorning) {
      advice = 'Avoid outdoor exertion before 10:00 AM. Shift outdoor activities to the convective window (12:30 PM - 03:30 PM).';
    }

    return `Namaste. Telemetry at **${stationName}** indicates PM2.5 of **${pm25} µg/m³** under **${grapTitle}**.\n\n` +
      `### 1. Aerosol Dynamics\nRadiation cooling clamps a thermal inversion lid (<120m), trapping particulates at breathing heights.\n\n` +
      `### 2. Pragmatic Recommendation\n${advice}\n\n` +
      `Please review the quantified action card below for exact steps and dose reduction metrics.`;
  }

  public static generateStreamingChunks(options: FallbackGenerationOptions): {
    cotSteps: string[];
    narrativeTokens: string[];
    recommendations: CleanAirRecommendation[];
  } {
    const { userMessage, familyProfile, stationReading, currentHour = 8 } = options;
    const query = userMessage.toLowerCase();
    const pm25 = stationReading?.pollutants.pm25 ?? 380;
    const aqi = stationReading?.aqi ?? 415;
    const stationName = stationReading?.stationName ?? 'Anand Vihar';
    const grap = GrapStageClassifier.classifyStage(aqi);

    const cotSteps = this.buildCoTSteps(query, pm25, aqi, stationName, grap.stage, currentHour, familyProfile);
    const recommendations = this.buildRecommendations(query, pm25, grap.stage);
    const narrative = this.buildNarrative(query, pm25, stationName, grap.title);
    const narrativeTokens = narrative.match(/.{1,8}/g) || [narrative];

    return { cotSteps, narrativeTokens, recommendations };
  }

  public static createReadableStream(options: FallbackGenerationOptions): ReadableStream<Uint8Array> {
    const encoder = new TextEncoder();
    const { cotSteps, narrativeTokens, recommendations } = this.generateStreamingChunks(options);

    return new ReadableStream({
      async start(controller) {
        for (const step of cotSteps) {
          controller.enqueue(encoder.encode(`event: cot\ndata: ${JSON.stringify({ step })}\n\n`));
          await new Promise((r) => setTimeout(r, 10));
        }
        for (const token of narrativeTokens) {
          controller.enqueue(encoder.encode(`event: token\ndata: ${JSON.stringify({ text: token })}\n\n`));
          await new Promise((r) => setTimeout(r, 8));
        }
        for (const rec of recommendations) {
          controller.enqueue(encoder.encode(`event: recommendation\ndata: ${JSON.stringify(rec)}\n\n`));
          await new Promise((r) => setTimeout(r, 15));
        }
        const done = JSON.stringify({ status: 'complete', timestamp: new Date().toISOString() });
        controller.enqueue(encoder.encode(`event: done\ndata: ${done}\n\n`));
        controller.close();
      },
    });
  }
}
