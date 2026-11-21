export interface IndoorAerosolParameters {
  outdoorPm25UgM3: number;
  roomVolumeM3: number;
  airExchangeRatePerHr: number; // AER (e.g. 0.5 sealed, 1.5 average, 2.5 drafty)
  penetrationFactor: number;    // P (e.g. 0.45 sealed, 0.85 unsealed, 0.30 weatherstripped)
  purifierCadrM3H: number;      // CADR in m3/hr (0 for none, ~300 commercial HEPA, ~480 Corsi-Rosenthal)
  indoorSourceRateUgH?: number; // S_indoor (e.g. cooking, incense)
  depositionRatePerHr?: number; // k_dep (default 0.2 / hr)
}

export interface IndoorAerosolResult {
  equilibriumIndoorPm25UgM3: number;
  indoorOutdoorRatio: number;
  percentageReduction: number;
  effectiveAirChangesPerHour: number;
  timeToReachHalfConcentrationMins: number;
}

export class IndoorAerosolPhysics {
  public static readonly DEFAULT_DEPOSITION_RATE = 0.2; // /hr
  public static readonly CORSI_ROSENTHAL_CADR_M3_H = 480; // 4x MERV-13 + Box Fan
  public static readonly COMMERCIAL_HEPA_CADR_M3_H = 320;

  public static calculateEquilibrium(params: IndoorAerosolParameters): IndoorAerosolResult {
    const cOutdoor = Math.max(0, params.outdoorPm25UgM3);
    const vRoom = Math.max(10, params.roomVolumeM3);
    const aer = Math.max(0.1, params.airExchangeRatePerHr);
    const p = Math.max(0.1, Math.min(1.0, params.penetrationFactor));
    const cadr = Math.max(0, params.purifierCadrM3H);
    const kDep = params.depositionRatePerHr ?? this.DEFAULT_DEPOSITION_RATE;
    const sIndoor = Math.max(0, params.indoorSourceRateUgH ?? 0);

    const purifierEquivalentAer = cadr / vRoom;
    const totalRemovalRate = aer + kDep + purifierEquivalentAer;

    const outdoorInfiltrationTerm = (cOutdoor * p * aer) / totalRemovalRate;
    const indoorSourceTerm = sIndoor / (vRoom * totalRemovalRate);
    const equilibriumIndoor = Number((outdoorInfiltrationTerm + indoorSourceTerm).toFixed(1));

    const indoorOutdoorRatio = cOutdoor > 0 ? Number((equilibriumIndoor / cOutdoor).toFixed(2)) : 0;
    const percentageReduction = Number((Math.max(0, 1 - indoorOutdoorRatio) * 100).toFixed(1));

    // Time to clear 50% of particulate load (t_1/2 = ln(2) / totalRemovalRate)
    const halfLifeHours = Math.LN2 / totalRemovalRate;
    const timeToReachHalfConcentrationMins = Number((halfLifeHours * 60).toFixed(1));

    return {
      equilibriumIndoorPm25UgM3: equilibriumIndoor,
      indoorOutdoorRatio,
      percentageReduction,
      effectiveAirChangesPerHour: Number(totalRemovalRate.toFixed(2)),
      timeToReachHalfConcentrationMins,
    };
  }

  public static simulateCorsiRosenthalBox(
    outdoorPm25: number,
    roomVolumeM3 = 50,
    isWeatherstripped = true
  ): IndoorAerosolResult {
    return this.calculateEquilibrium({
      outdoorPm25UgM3: outdoorPm25,
      roomVolumeM3,
      airExchangeRatePerHr: isWeatherstripped ? 0.45 : 1.2,
      penetrationFactor: isWeatherstripped ? 0.35 : 0.75,
      purifierCadrM3H: this.CORSI_ROSENTHAL_CADR_M3_H,
      indoorSourceRateUgH: 0,
    });
  }

  public static comparePurifierTechnologies(outdoorPm25: number, roomVolumeM3 = 50): {
    baselineNoFilter: IndoorAerosolResult;
    commercialHepa: IndoorAerosolResult;
    corsiRosenthalBox: IndoorAerosolResult;
  } {
    const baselineNoFilter = this.calculateEquilibrium({
      outdoorPm25UgM3: outdoorPm25,
      roomVolumeM3,
      airExchangeRatePerHr: 1.2,
      penetrationFactor: 0.8,
      purifierCadrM3H: 0,
    });

    const commercialHepa = this.calculateEquilibrium({
      outdoorPm25UgM3: outdoorPm25,
      roomVolumeM3,
      airExchangeRatePerHr: 0.8,
      penetrationFactor: 0.6,
      purifierCadrM3H: this.COMMERCIAL_HEPA_CADR_M3_H,
    });

    const corsiRosenthalBox = this.simulateCorsiRosenthalBox(outdoorPm25, roomVolumeM3, true);

    return {
      baselineNoFilter,
      commercialHepa,
      corsiRosenthalBox,
    };
  }
}
