import { ActivitySafetyRating, DiurnalInversionData } from './types';

export class DiurnalInversionModel {
  public static readonly H_MIN_METERS = 80;
  public static readonly H_MAX_METERS = 1400;

  public static calculateMixingHeight(hourFloat: number): number {
    const t = ((hourFloat % 24) + 24) % 24;
    if (t < 8 || t > 18) {
      return this.H_MIN_METERS;
    }
    const sineTerm = Math.sin((Math.PI * (t - 8)) / 10);
    const convectiveComponent = Math.pow(Math.max(0, sineTerm), 1.6);
    return Math.round(
      this.H_MIN_METERS + (this.H_MAX_METERS - this.H_MIN_METERS) * convectiveComponent
    );
  }

  public static calculateTrafficIntensity(hourFloat: number): number {
    const t = ((hourFloat % 24) + 24) % 24;
    const morningPeak = Math.exp(-Math.pow(t - 8.5, 2) / (2 * 1.44));
    const eveningPeak = 0.85 * Math.exp(-Math.pow(t - 19.5, 2) / (2 * 2.25));
    return morningPeak + eveningPeak;
  }

  public static calculateWindSpeed(hourFloat: number): number {
    const t = ((hourFloat % 24) + 24) % 24;
    // Low wind overnight (0.8 m/s), rising to 3.5 m/s in afternoon
    if (t >= 11 && t <= 16) {
      return 3.2 + 0.8 * Math.sin((Math.PI * (t - 11)) / 5);
    }
    if (t >= 7 && t < 11) {
      return 1.0 + (t - 7) * 0.55;
    }
    if (t > 16 && t <= 21) {
      return 3.2 - (t - 16) * 0.4;
    }
    return 0.9;
  }

  public static calculateDiurnalPoint(hour: number): DiurnalInversionData {
    const h = ((hour % 24) + 24) % 24;
    const mixingHeightMeters = this.calculateMixingHeight(h);
    const traffic = this.calculateTrafficIntensity(h);
    const windSpeed = this.calculateWindSpeed(h);

    const dilutionRatio = Math.sqrt(mixingHeightMeters / this.H_MIN_METERS);
    const scalingFactor = Number(((1 / dilutionRatio) * (1 + 0.4 * traffic)).toFixed(3));

    // Temperature profile in Delhi winter: min ~7C at 06:00, max ~22C at 14:30
    const tempPhase = Math.sin((Math.PI * (h - 6)) / 12);
    const temperatureC = Number(
      (h >= 6 && h <= 18 ? 7 + 15 * Math.max(0, tempPhase) : 7 + 4 * Math.max(0, Math.cos((Math.PI * (h - 18)) / 12))).toFixed(1)
    );

    // Humidity profile: high at dawn (~92%), low in afternoon (~42%)
    const relativeHumidityPct = Number(
      Math.max(35, Math.min(98, 92 - (temperatureC - 7) * 3.3)).toFixed(1)
    );

    // Thermal inversion delta T: peaks at dawn (5.2 C lid), collapses at noon
    const inversionStrengthDeltaC = Number(
      (mixingHeightMeters > 300 ? 0 : Math.max(0, 5.2 * (1 - (h >= 7 && h <= 11 ? (h - 7) / 4 : 0)))).toFixed(1)
    );

    const dispersionIndex = Math.round(mixingHeightMeters * windSpeed);

    let recommendedOutdoorActivity: ActivitySafetyRating = 'moderate';
    if (h >= 12 && h <= 15) {
      recommendedOutdoorActivity = 'optimal';
    } else if ((h >= 5 && h <= 9) || (h >= 19 && h <= 22)) {
      recommendedOutdoorActivity = 'hazardous';
    }

    return {
      hour: h,
      mixingHeightMeters,
      temperatureC,
      inversionStrengthDeltaC,
      relativeHumidityPct,
      windSpeedKmh: Number((windSpeed * 3.6).toFixed(1)),
      dispersionIndex,
      recommendedOutdoorActivity,
      scalingFactor,
    };
  }

  public static generate24HourProfile(): DiurnalInversionData[] {
    const profile: DiurnalInversionData[] = [];
    for (let h = 0; h < 24; h++) {
      profile.push(this.calculateDiurnalPoint(h));
    }
    return profile;
  }

  public static getOptimalOutdoorWindow(): { startHour: number; endHour: number; description: string } {
    return {
      startHour: 12,
      endHour: 15,
      description: 'Peak convective boundary layer expansion (mixing height 1100–1400m) maximizes atmospheric dilution.',
    };
  }

  public static getHazardousMorningWindow(): { startHour: number; endHour: number; description: string } {
    return {
      startHour: 5,
      endHour: 9,
      description: 'Nocturnal radiation inversion lid (mixing height < 120m) traps rush hour exhaust and biomass smoke.',
    };
  }
}
