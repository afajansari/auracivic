import {
  HealthRiskSeverity,
  PollutantKey,
  PollutantReadings,
  WhoExceedanceResult,
} from './types';

export interface WhoGuidelineLimit {
  limit: number;
  averagingPeriod: '24h' | '8h' | 'annual';
}

export class WhoAqiComparisonCalculator {
  public static readonly WHO_2021_LIMITS: Partial<Record<PollutantKey, WhoGuidelineLimit>> = {
    pm25: { limit: 15, averagingPeriod: '24h' },
    pm10: { limit: 45, averagingPeriod: '24h' },
    no2: { limit: 25, averagingPeriod: '24h' },
    so2: { limit: 40, averagingPeriod: '24h' },
    co: { limit: 4.0, averagingPeriod: '24h' },
    o3: { limit: 100, averagingPeriod: '8h' },
  };

  public static classifySeverity(exceedanceRatio: number): HealthRiskSeverity {
    if (exceedanceRatio <= 1.0) return 'minimal';
    if (exceedanceRatio <= 3.0) return 'moderate';
    if (exceedanceRatio <= 7.0) return 'high';
    if (exceedanceRatio <= 15.0) return 'hazardous';
    return 'catastrophic';
  }

  public static compareSinglePollutant(
    pollutant: PollutantKey,
    ambientConcentration: number
  ): WhoExceedanceResult | null {
    const guideline = this.WHO_2021_LIMITS[pollutant];
    if (!guideline || ambientConcentration < 0 || isNaN(ambientConcentration)) {
      return null;
    }

    const exceedanceRatio = Number((ambientConcentration / guideline.limit).toFixed(2));
    const exceedancePercentage = Number(
      Math.max(0, ((ambientConcentration - guideline.limit) / guideline.limit) * 100).toFixed(1)
    );

    return {
      pollutant,
      ambientConcentration,
      whoLimit: guideline.limit,
      averagingPeriod: guideline.averagingPeriod,
      exceedanceRatio,
      exceedancePercentage,
      healthRiskSeverity: this.classifySeverity(exceedanceRatio),
    };
  }

  public static compareAllReadings(readings: PollutantReadings): WhoExceedanceResult[] {
    const results: WhoExceedanceResult[] = [];
    const keys = Object.keys(readings) as PollutantKey[];

    for (const key of keys) {
      const val = readings[key];
      if (val !== undefined && val !== null) {
        const result = this.compareSinglePollutant(key, val);
        if (result) {
          results.push(result);
        }
      }
    }

    return results.sort((a, b) => b.exceedanceRatio - a.exceedanceRatio);
  }

  public static getPm25ExceedanceSummary(ambientPm25: number): string {
    const result = this.compareSinglePollutant('pm25', ambientPm25);
    if (!result) return 'Invalid PM2.5 measurement';
    if (result.exceedanceRatio <= 1.0) {
      return `PM2.5 is within the WHO 2021 daily health threshold (15 µg/m³).`;
    }
    return `PM2.5 is ${result.exceedanceRatio}x the WHO 2021 safe daily limit (+${result.exceedancePercentage}% exceedance). Risk level: ${result.healthRiskSeverity.toUpperCase()}.`;
  }
}
