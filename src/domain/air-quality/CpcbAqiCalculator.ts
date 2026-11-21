import {
  CpcbAqiCategory,
  CpcbAqiResult,
  PollutantKey,
  PollutantReadings,
} from './types';

interface BreakpointInterval {
  cLow: number;
  cHigh: number;
  iLow: number;
  iHigh: number;
}

export class CpcbAqiCalculator {
  private static readonly BREAKPOINTS: Record<PollutantKey, BreakpointInterval[]> = {
    pm25: [
      { cLow: 0, cHigh: 30, iLow: 0, iHigh: 50 },
      { cLow: 30, cHigh: 60, iLow: 50, iHigh: 100 },
      { cLow: 60, cHigh: 90, iLow: 100, iHigh: 200 },
      { cLow: 90, cHigh: 120, iLow: 200, iHigh: 300 },
      { cLow: 120, cHigh: 250, iLow: 300, iHigh: 400 },
      { cLow: 250, cHigh: 380, iLow: 400, iHigh: 500 },
    ],
    pm10: [
      { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
      { cLow: 50, cHigh: 100, iLow: 50, iHigh: 100 },
      { cLow: 100, cHigh: 250, iLow: 100, iHigh: 200 },
      { cLow: 250, cHigh: 350, iLow: 200, iHigh: 300 },
      { cLow: 350, cHigh: 430, iLow: 300, iHigh: 400 },
      { cLow: 430, cHigh: 510, iLow: 400, iHigh: 500 },
    ],
    no2: [
      { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
      { cLow: 40, cHigh: 80, iLow: 50, iHigh: 100 },
      { cLow: 80, cHigh: 180, iLow: 100, iHigh: 200 },
      { cLow: 180, cHigh: 280, iLow: 200, iHigh: 300 },
      { cLow: 280, cHigh: 400, iLow: 300, iHigh: 400 },
      { cLow: 400, cHigh: 500, iLow: 400, iHigh: 500 },
    ],
    so2: [
      { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
      { cLow: 40, cHigh: 80, iLow: 50, iHigh: 100 },
      { cLow: 80, cHigh: 380, iLow: 100, iHigh: 200 },
      { cLow: 380, cHigh: 800, iLow: 200, iHigh: 300 },
      { cLow: 800, cHigh: 1600, iLow: 300, iHigh: 400 },
      { cLow: 1600, cHigh: 2000, iLow: 400, iHigh: 500 },
    ],
    co: [
      { cLow: 0.0, cHigh: 1.0, iLow: 0, iHigh: 50 },
      { cLow: 1.0, cHigh: 2.0, iLow: 50, iHigh: 100 },
      { cLow: 2.0, cHigh: 10.0, iLow: 100, iHigh: 200 },
      { cLow: 10.0, cHigh: 17.0, iLow: 200, iHigh: 300 },
      { cLow: 17.0, cHigh: 34.0, iLow: 300, iHigh: 400 },
      { cLow: 34.0, cHigh: 50.0, iLow: 400, iHigh: 500 },
    ],
    o3: [
      { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
      { cLow: 50, cHigh: 100, iLow: 50, iHigh: 100 },
      { cLow: 100, cHigh: 168, iLow: 100, iHigh: 200 },
      { cLow: 168, cHigh: 208, iLow: 200, iHigh: 300 },
      { cLow: 208, cHigh: 748, iLow: 300, iHigh: 400 },
      { cLow: 748, cHigh: 1000, iLow: 400, iHigh: 500 },
    ],
    nh3: [
      { cLow: 0, cHigh: 200, iLow: 0, iHigh: 50 },
      { cLow: 200, cHigh: 400, iLow: 50, iHigh: 100 },
      { cLow: 400, cHigh: 800, iLow: 100, iHigh: 200 },
      { cLow: 800, cHigh: 1200, iLow: 200, iHigh: 300 },
      { cLow: 1200, cHigh: 1800, iLow: 300, iHigh: 400 },
      { cLow: 1800, cHigh: 2500, iLow: 400, iHigh: 500 },
    ],
    pb: [
      { cLow: 0.0, cHigh: 0.5, iLow: 0, iHigh: 50 },
      { cLow: 0.5, cHigh: 1.0, iLow: 50, iHigh: 100 },
      { cLow: 1.0, cHigh: 2.0, iLow: 100, iHigh: 200 },
      { cLow: 2.0, cHigh: 3.0, iLow: 200, iHigh: 300 },
      { cLow: 3.0, cHigh: 3.5, iLow: 300, iHigh: 400 },
      { cLow: 3.5, cHigh: 5.0, iLow: 400, iHigh: 500 },
    ],
  };

  public static calculateSubIndex(pollutant: PollutantKey, concentration: number): number {
    if (concentration < 0 || isNaN(concentration)) return 0;
    const intervals = this.BREAKPOINTS[pollutant];
    if (!intervals || intervals.length === 0) return 0;

    for (const item of intervals) {
      if (concentration >= item.cLow && concentration <= item.cHigh) {
        const slope = (item.iHigh - item.iLow) / (item.cHigh - item.cLow);
        return Math.round(item.iLow + slope * (concentration - item.cLow));
      }
    }

    const last = intervals[intervals.length - 1];
    if (concentration > last.cHigh) {
      const slope = (last.iHigh - last.iLow) / (last.cHigh - last.cLow);
      return Math.round(last.iHigh + slope * (concentration - last.cHigh));
    }

    return 0;
  }

  public static classifyAqi(aqi: number): CpcbAqiCategory {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Satisfactory';
    if (aqi <= 200) return 'Moderate';
    if (aqi <= 300) return 'Poor';
    if (aqi <= 400) return 'Very Poor';
    return 'Severe';
  }

  public static calculateCompositeAqi(readings: PollutantReadings): CpcbAqiResult {
    const subIndices: Partial<Record<PollutantKey, number>> = {};
    let maxAqi = 0;
    let prominent: PollutantKey = 'pm25';
    let validPollutantCount = 0;
    let hasParticulate = false;

    const keys = Object.keys(readings) as PollutantKey[];
    for (const key of keys) {
      const val = readings[key];
      if (val !== undefined && val !== null && !isNaN(val) && val >= 0) {
        const subIndex = this.calculateSubIndex(key, val);
        subIndices[key] = subIndex;
        validPollutantCount++;
        if (key === 'pm25' || key === 'pm10') {
          hasParticulate = true;
        }
        if (subIndex > maxAqi) {
          maxAqi = subIndex;
          prominent = key;
        }
      }
    }

    const isValid = validPollutantCount >= 3 && hasParticulate;
    let validationMessage: string | undefined;

    if (!isValid) {
      if (validPollutantCount < 3) {
        validationMessage = `CPCB requires at least 3 pollutants (received ${validPollutantCount}).`;
      } else if (!hasParticulate) {
        validationMessage = 'CPCB requires at least one particulate pollutant (PM2.5 or PM10).';
      }
    }

    return {
      aqi: maxAqi,
      category: this.classifyAqi(maxAqi),
      prominentPollutant: prominent,
      subIndices,
      isValid,
      validationMessage,
    };
  }
}
