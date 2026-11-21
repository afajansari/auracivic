import {
  AviationVisibilityCategory,
  OpticalVisibilityResult,
} from './types';

export interface KoschmiederInput {
  pm25UgM3: number;
  pm10UgM3: number;
  no2UgM3?: number;
  relativeHumidityPct: number;
}

export class KoschmiederVisibilityCalculator {
  public static readonly RAYLEIGH_SCATTERING_KM_INV = 0.011;
  public static readonly NO2_ABSORPTION_FACTOR = 0.00017;
  public static readonly PM25_SCATTERING_EFFICIENCY = 0.0038;
  public static readonly PM_COARSE_SCATTERING_EFFICIENCY = 0.0006;
  public static readonly PM25_ABSORPTION_EFFICIENCY = 0.0012;
  public static readonly KOSCHMIEDER_CONSTANT = 3.912;

  public static calculateHygroscopicFactor(relativeHumidityPct: number): number {
    const rh = Math.max(0, Math.min(100, relativeHumidityPct));
    if (rh <= 50) {
      return 1.0;
    }
    if (rh <= 80) {
      return 1.0 + 0.15 * ((rh - 50) / 30);
    }
    if (rh < 98) {
      return 1.15 + 2.05 * Math.pow((rh - 80) / 18, 0.9);
    }
    return 3.2;
  }

  public static classifyAviationCategory(visibilityMeters: number): AviationVisibilityCategory {
    if (visibilityMeters < 200) return 'CAT-III';
    if (visibilityMeters < 550) return 'CAT-II';
    if (visibilityMeters < 800) return 'CAT-I';
    return 'Normal';
  }

  public static calculateVisibility(input: KoschmiederInput): OpticalVisibilityResult {
    const pm25 = Math.max(0, input.pm25UgM3);
    const pm10 = Math.max(pm25, input.pm10UgM3);
    const no2 = Math.max(0, input.no2UgM3 ?? 0);
    const rh = Math.max(0, Math.min(100, input.relativeHumidityPct));

    const fRh = this.calculateHygroscopicFactor(rh);
    const coarsePm = Math.max(0, pm10 - pm25);

    const bSp = this.PM25_SCATTERING_EFFICIENCY * pm25 * fRh + this.PM_COARSE_SCATTERING_EFFICIENCY * coarsePm;
    const bAp = this.PM25_ABSORPTION_EFFICIENCY * pm25;
    const bAg = this.NO2_ABSORPTION_FACTOR * no2;
    const bSg = this.RAYLEIGH_SCATTERING_KM_INV;

    const bExt = Math.max(0.0001, bSp + bAp + bAg + bSg);
    const rawVisibilityKm = this.KOSCHMIEDER_CONSTANT / bExt;
    const clampedVisibilityKm = Math.max(0.05, Math.min(25.0, rawVisibilityKm));
    const visibilityMeters = Math.round(clampedVisibilityKm * 1000);

    return {
      extinctionCoefficientKmInv: Number(bExt.toFixed(4)),
      visibilityKm: Number(clampedVisibilityKm.toFixed(3)),
      visibilityMeters,
      aviationCategory: this.classifyAviationCategory(visibilityMeters),
      hygroscopicFactor: Number(fRh.toFixed(3)),
      particulateScatteringCoeff: Number(bSp.toFixed(4)),
      particulateAbsorptionCoeff: Number(bAp.toFixed(4)),
      gasAbsorptionCoeff: Number(bAg.toFixed(4)),
      rayleighScatteringCoeff: Number(bSg.toFixed(4)),
    };
  }
}
