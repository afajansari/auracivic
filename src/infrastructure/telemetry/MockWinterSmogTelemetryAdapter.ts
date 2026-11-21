import { CpcbAqiCalculator } from '../../domain/air-quality/CpcbAqiCalculator';
import { DiurnalInversionModel } from '../../domain/air-quality/DiurnalInversionModel';
import { PollutantReadings } from '../../domain/air-quality/types';
import { CaaqmsStation, StationRegistry } from './StationRegistry';
import {
  ITelemetryAdapter,
  StationDiurnalProfile,
  StationTelemetryReading,
} from './types';

interface DiurnalMultipliers {
  pm25Mult: number;
  pm10Mult: number;
  no2Mult: number;
  so2Mult: number;
  coMult: number;
  o3UgM3: number;
  nh3Mult: number;
  pbMult: number;
}

export class MockWinterSmogTelemetryAdapter implements ITelemetryAdapter {
  private calculateDiurnalMultipliers(h: number, H: number, T: number): DiurnalMultipliers {
    const D = Math.sqrt(H / DiurnalInversionModel.H_MIN_METERS);
    const physicalFactor = (1 / D) * (1 + 0.35 * T);

    const pm25Mult = Math.max(0.55, Math.min(1.48, 0.45 + 0.72 * physicalFactor));
    const pm10Mult = pm25Mult * (1 + 0.08 * T);
    const isMidday = h >= 11 && h <= 16;
    const no2Mult = Math.max(0.45, Math.min(1.4, 0.55 + 0.65 * T - (isMidday ? 0.25 : 0)));
    const so2Mult = Math.max(0.65, Math.min(1.35, 0.75 + 0.45 * (80 / H)));
    const coMult = Math.max(0.6, Math.min(1.45, 0.65 + 0.45 * T + 0.25 * (80 / H)));
    const nh3Mult = Math.max(0.7, Math.min(1.3, 0.75 + 0.35 * (80 / H)));

    let o3UgM3 = 14;
    if (h >= 9 && h <= 17) {
      o3UgM3 = Math.round(14 + 78 * Math.pow(Math.max(0, Math.sin((Math.PI * (h - 9)) / 8)), 1.3));
    } else if (h > 17 && h <= 20) {
      o3UgM3 = Math.round(14 + 18 * Math.exp(-(h - 17)));
    }

    return { pm25Mult, pm10Mult, no2Mult, so2Mult, coMult, o3UgM3, nh3Mult, pbMult: pm25Mult };
  }

  private generateStationPollutants(station: CaaqmsStation, hour: number): Required<PollutantReadings> {
    const H = DiurnalInversionModel.calculateMixingHeight(hour);
    const T = DiurnalInversionModel.calculateTrafficIntensity(hour);
    const mults = this.calculateDiurnalMultipliers(hour, H, T);

    const baseSo2 = station.isPollutionHotspot ? 36 : 20;
    const baseCo = station.isPollutionHotspot ? 3.6 : 2.2;
    const baseNh3 = station.isPollutionHotspot ? 52 : 32;
    const basePb = station.isPollutionHotspot ? 0.35 : 0.18;

    return {
      pm25: Math.round(station.winterBaselinePm25 * mults.pm25Mult),
      pm10: Math.round(station.winterBaselinePm10 * mults.pm10Mult),
      no2: Math.round(station.winterBaselineNo2 * mults.no2Mult),
      so2: Math.round(baseSo2 * mults.so2Mult),
      co: Number((baseCo * mults.coMult).toFixed(1)),
      o3: mults.o3UgM3,
      nh3: Math.round(baseNh3 * mults.nh3Mult),
      pb: Number((basePb * mults.pbMult).toFixed(2)),
    };
  }

  public computeReadingForHour(station: CaaqmsStation, hour: number, timestamp?: string): StationTelemetryReading {
    const pollutants = this.generateStationPollutants(station, hour);
    const aqiResult = CpcbAqiCalculator.calculateCompositeAqi(pollutants);
    const diurnalPoint = DiurnalInversionModel.calculateDiurnalPoint(hour);

    return {
      stationId: station.stationId,
      stationName: station.stationName,
      timestamp: timestamp ?? new Date().toISOString(),
      hour,
      pollutants,
      aqi: aqiResult.aqi,
      category: aqiResult.category,
      prominentPollutant: aqiResult.prominentPollutant,
      subIndices: aqiResult.subIndices,
      mixingHeightMeters: diurnalPoint.mixingHeightMeters,
      temperatureC: diurnalPoint.temperatureC,
      relativeHumidityPct: diurnalPoint.relativeHumidityPct,
      windSpeedMps: DiurnalInversionModel.calculateWindSpeed(hour),
      inversionStrengthDeltaC: diurnalPoint.inversionStrengthDeltaC,
      dispersionIndex: diurnalPoint.dispersionIndex,
      isHotspot: station.isPollutionHotspot,
      source: 'mock_fallback',
    };
  }

  private resolveCurrentIstHour(): number {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utc + 5.5 * 3600000);
    return ist.getHours();
  }

  public async getStationTelemetry(stationId: string, targetHour?: number): Promise<StationTelemetryReading> {
    const station = StationRegistry.getStationById(stationId) ?? StationRegistry.getAllStations()[0];
    const hour = targetHour !== undefined ? ((targetHour % 24) + 24) % 24 : this.resolveCurrentIstHour();
    return this.computeReadingForHour(station, hour);
  }

  public async getStationDiurnalProfile(stationId: string): Promise<StationDiurnalProfile> {
    const station = StationRegistry.getStationById(stationId) ?? StationRegistry.getAllStations()[0];
    const currentHour = this.resolveCurrentIstHour();
    const currentReading = this.computeReadingForHour(station, currentHour);
    const hourlyReadings: StationTelemetryReading[] = [];

    for (let h = 0; h < 24; h++) {
      hourlyReadings.push(this.computeReadingForHour(station, h));
    }

    return {
      station,
      generatedAt: new Date().toISOString(),
      currentReading,
      hourlyReadings,
      optimalWindow: DiurnalInversionModel.getOptimalOutdoorWindow(),
      hazardousWindow: DiurnalInversionModel.getHazardousMorningWindow(),
    };
  }

  public async getAllStationsCurrentTelemetry(targetHour?: number): Promise<StationTelemetryReading[]> {
    const stations = StationRegistry.getAllStations();
    const hour = targetHour !== undefined ? ((targetHour % 24) + 24) % 24 : this.resolveCurrentIstHour();
    return stations.map((station) => this.computeReadingForHour(station, hour));
  }
}
