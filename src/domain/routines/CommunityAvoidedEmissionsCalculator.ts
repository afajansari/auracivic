import { AvoidedEmissionsResult } from './types';

export class CommunityAvoidedEmissionsCalculator {
  // Emission factors per passenger-kilometer (g/km for PM, kg/km for CO2e)
  public static readonly EF_PETROL_CAR = { pm25GPerKm: 0.035, pm10GPerKm: 0.055, co2eKgPerKm: 0.142 };
  public static readonly EF_DIESEL_CAR = { pm25GPerKm: 0.115, pm10GPerKm: 0.16, co2eKgPerKm: 0.165 };
  public static readonly EF_TWO_WHEELER = { pm25GPerKm: 0.022, pm10GPerKm: 0.03, co2eKgPerKm: 0.045 };
  public static readonly EF_DELHI_METRO = { pm25GPerKm: 0.0, pm10GPerKm: 0.0, co2eKgPerKm: 0.016 };

  // Biomass warming fire emission factors per kg burned
  public static readonly EF_BIOMASS_FIRE = { pm25GPerKg: 8.5, pm10GPerKg: 14.2, co2eKgPerKg: 1.48 };

  // Cooking emission factors per meal
  public static readonly EF_BIOMASS_CHULHA = { pm25GPerMeal: 6.2, pm10GPerMeal: 9.8, co2eKgPerMeal: 1.25 };
  public static readonly EF_ELECTRIC_INDUCTION = { pm25GPerMeal: 0.0, pm10GPerMeal: 0.0, co2eKgPerMeal: 0.38 };

  public static calculateTransitShift(
    modeFrom: 'solo_petrol_car' | 'solo_diesel_car' | 'two_wheeler',
    distanceKm: number,
    modeTo: 'delhi_metro' | 'carpool' | 'wfh' = 'delhi_metro'
  ): AvoidedEmissionsResult {
    const km = Math.max(0, distanceKm);
    let baselineEf = this.EF_PETROL_CAR;
    if (modeFrom === 'solo_diesel_car') baselineEf = this.EF_DIESEL_CAR;
    if (modeFrom === 'two_wheeler') baselineEf = this.EF_TWO_WHEELER;

    let targetEf = this.EF_DELHI_METRO;
    if (modeTo === 'carpool') {
      targetEf = {
        pm25GPerKm: baselineEf.pm25GPerKm * 0.25,
        pm10GPerKm: baselineEf.pm10GPerKm * 0.25,
        co2eKgPerKm: baselineEf.co2eKgPerKm * 0.25,
      };
    } else if (modeTo === 'wfh') {
      targetEf = { pm25GPerKm: 0, pm10GPerKm: 0, co2eKgPerKm: 0 };
    }

    const avoidedPm25Grams = Number(((baselineEf.pm25GPerKm - targetEf.pm25GPerKm) * km).toFixed(3));
    const avoidedPm10Grams = Number(((baselineEf.pm10GPerKm - targetEf.pm10GPerKm) * km).toFixed(3));
    const avoidedCo2eKg = Number(((baselineEf.co2eKgPerKm - targetEf.co2eKgPerKm) * km).toFixed(3));

    return {
      avoidedPm25Grams,
      avoidedPm10Grams,
      avoidedCo2eKg,
      narrativeSummary: `Shifting ${km} km commute from ${modeFrom} to ${modeTo} prevents ${avoidedPm25Grams} g of street PM2.5 and cuts ${avoidedCo2eKg} kg of CO2e.`,
    };
  }

  public static calculateCleanNightShelterHeating(
    kgBiomassPrevented: number,
    electricHeaterHours = 8
  ): AvoidedEmissionsResult {
    const kg = Math.max(0, kgBiomassPrevented);
    const avoidedPm25Grams = Number((kg * this.EF_BIOMASS_FIRE.pm25GPerKg).toFixed(2));
    const avoidedPm10Grams = Number((kg * this.EF_BIOMASS_FIRE.pm10GPerKg).toFixed(2));

    // 1.2 kW heater * hours * 0.72 kg CO2/kWh grid intensity
    const heaterCo2e = electricHeaterHours * 1.2 * 0.72;
    const fireCo2e = kg * this.EF_BIOMASS_FIRE.co2eKgPerKg;
    const avoidedCo2eKg = Number((fireCo2e - heaterCo2e).toFixed(2));

    return {
      avoidedPm25Grams,
      avoidedPm10Grams,
      avoidedCo2eKg,
      narrativeSummary: `Eliminating ${kg} kg biomass night warming fire prevents ${avoidedPm25Grams} g toxic fine smoke with ${avoidedCo2eKg} kg net CO2e reduction.`,
    };
  }

  public static calculateDustMistingSuppression(
    areaTreatedM2: number,
    dailyPasses = 2
  ): AvoidedEmissionsResult {
    const areaUnits = Math.max(0, areaTreatedM2) / 100; // per 100 m2
    const avoidedPm25Grams = Number((areaUnits * 18.2 * dailyPasses).toFixed(1));
    const avoidedPm10Grams = Number((areaUnits * 78.0 * dailyPasses).toFixed(1));
    const pumpPowerCo2eKg = Number((areaUnits * 0.12 * dailyPasses).toFixed(2));

    return {
      avoidedPm25Grams,
      avoidedPm10Grams,
      avoidedCo2eKg: -pumpPowerCo2eKg, // Slight carbon increase from pump electricity
      narrativeSummary: `Water misting ${areaTreatedM2} m² suppresses ${avoidedPm10Grams} g PM10 and ${avoidedPm25Grams} g PM2.5 silt resuspension.`,
    };
  }

  public static calculateInductionCookingShift(mealsPerDay: number): AvoidedEmissionsResult {
    const meals = Math.max(0, mealsPerDay);
    const avoidedPm25Grams = Number(
      (meals * (this.EF_BIOMASS_CHULHA.pm25GPerMeal - this.EF_ELECTRIC_INDUCTION.pm25GPerMeal)).toFixed(2)
    );
    const avoidedPm10Grams = Number(
      (meals * (this.EF_BIOMASS_CHULHA.pm10GPerMeal - this.EF_ELECTRIC_INDUCTION.pm10GPerMeal)).toFixed(2)
    );
    const avoidedCo2eKg = Number(
      (meals * (this.EF_BIOMASS_CHULHA.co2eKgPerMeal - this.EF_ELECTRIC_INDUCTION.co2eKgPerMeal)).toFixed(2)
    );

    return {
      avoidedPm25Grams,
      avoidedPm10Grams,
      avoidedCo2eKg,
      narrativeSummary: `Switching ${meals} meals from solid fuel chulha to induction eliminates ${avoidedPm25Grams} g indoor PM2.5.`,
    };
  }
}
