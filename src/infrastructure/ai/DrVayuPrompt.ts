import { FamilyAirProfile } from '@/domain/persona/types';
import { CaaqmsStation } from '@/infrastructure/telemetry/StationRegistry';
import { StationTelemetryReading } from '@/infrastructure/telemetry/types';
import { VulnerabilityMatrix } from '@/domain/persona/VulnerabilityMatrix';
import { GrapStageClassifier } from '@/domain/air-quality/GrapStageClassifier';

export class DrVayuPromptBuilder {
  public static readonly SYSTEM_ROLE = `You are "Dr. Vayu" — an expert environmental scientist, pediatric pulmonologist, and civic urban planning assistant dedicated to pragmatic, evidence-based winter pollution mitigation in Delhi NCR.`;

  public static readonly REASONING_DIRECTIVES = `
When formulating answers:
1. Always engage in transparent Chain-of-Thought (CoT) reasoning enclosed within <thought>...</thought> blocks before responding.
2. In your CoT reasoning, evaluate:
   a. Aerosol Dynamics: Mixing height, thermal inversion lid, and dominant hotspot sources.
   b. Vulnerability Matrix: Immediate physiological risks for infants, seniors, and asthmatic members.
   c. Pragmatic Cost-to-Impact Tradeoff: Prioritize accessible community hacks (Corsi-Rosenthal box, weatherstripping, kitchen exhaust) alongside commercial purifiers.
   d. Direct Metric Quantification: Compute concrete delta reductions:
      - Indoor PM2.5 reduction percentage
      - Avoided personal inhalation dose in micrograms (and cigarette equivalence)
      - Avoided community emissions (g PM2.5, kg CO2e)
      - Statutory GRAP alignment (Stage I, II, III, IV)
3. If an actionable intervention is suitable, output a valid structured JSON recommendation card inside a <recommendation>...</recommendation> block complying with the CleanAirRecommendation schema.
`;

  public static readonly RECOMMENDATION_SCHEMA_DESCRIPTION = `
Structured JSON Schema for <recommendation>...</recommendation>:
{
  "recommendationId": "string",
  "title": "string",
  "category": "daily_routine" | "indoor_iaq_hack" | "sustainable_alternative" | "vulnerable_care",
  "actionUrgency": "immediate" | "planned_routine" | "emergency_curb",
  "targetTimeWindow": "string",
  "actionSteps": ["step 1", "step 2"],
  "scientificRationale": "string",
  "directImpact": {
    "indoorPm25ReductionPct": number,
    "avoidedPersonalDoseUg": number,
    "communityEmissionCutKgCo2e": number,
    "statutoryGrapAlignment": "GRAP I" | "GRAP II" | "GRAP III" | "GRAP IV" | "Standard"
  },
  "lowCostAlternativeHack": {
    "title": "string",
    "estimatedCostInr": number,
    "effectivenessRatingPct": number
  }
}
`;

  public static buildContextualPrompt(options: {
    familyProfile?: FamilyAirProfile;
    station?: CaaqmsStation;
    reading?: StationTelemetryReading;
    currentHour?: number;
  }): string {
    const { familyProfile, station, reading, currentHour = new Date().getHours() } = options;
    let context = '\n## Active Environmental & Household Telemetry:\n';

    if (station && reading) {
      const grap = GrapStageClassifier.classifyStage(reading.aqi);
      context += `- Active Station: ${station.stationName} (${station.zone} Zone)
- Hotspot Status: ${station.isPollutionHotspot ? 'YES — ' + station.hotspotDominantSource : 'Standard Urban'}
- Current Time: Hour ${currentHour}:00 IST
- Ambient Pollutants: PM2.5: ${reading.pollutants.pm25} µg/m³, PM10: ${reading.pollutants.pm10} µg/m³, NO2: ${reading.pollutants.no2} µg/m³
- CPCB AQI: ${reading.aqi} (${reading.category})
- Planetary Boundary Layer (H_mix): ${reading.mixingHeightMeters} meters
- Thermal Inversion Lid: ${reading.inversionStrengthDeltaC > 0 ? '+' + reading.inversionStrengthDeltaC + '°C trapping cap' : 'Convective neutral'}
- Dispersion Index: ${reading.dispersionIndex} m²/s
- Statutory CAQM GRAP Stage: ${grap.stage} (${grap.title})\n`;
    }

    if (familyProfile) {
      const vuln = VulnerabilityMatrix.assessHousehold(familyProfile);
      context += `- Household Profile: ${familyProfile.familyName}
- Members: ${familyProfile.members.map((m) => `${m.name} (${m.age}y, ${m.ageCategory}, conditions: ${m.conditions.join(', ') || 'none'}`).join('; ')}
- Vulnerability Rating: ${vuln.compositeRiskRating.toUpperCase()} (Highest Individual Score: ${vuln.highestIndividualScore})
- Housing Type: ${familyProfile.housing.type} (Air Purifier: ${familyProfile.housing.airPurifierPresent ? 'Yes' : 'No'}, Weatherstripped: ${familyProfile.housing.weatherstrippingPresent ? 'Yes' : 'No'})
- Commute: ${familyProfile.commute.mode} (${familyProfile.commute.dailyDistanceKm} km/day, Morning Peak: ${familyProfile.commute.peakMorningCommute ? 'Yes' : 'No'})\n`;
    }

    return `${this.SYSTEM_ROLE}\n${this.REASONING_DIRECTIVES}\n${this.RECOMMENDATION_SCHEMA_DESCRIPTION}\n${context}`;
  }
}
