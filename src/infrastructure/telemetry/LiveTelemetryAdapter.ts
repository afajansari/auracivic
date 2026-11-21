import { CpcbAqiCalculator } from '../../domain/air-quality/CpcbAqiCalculator';
import { DiurnalInversionModel } from '../../domain/air-quality/DiurnalInversionModel';
import { PollutantReadings } from '../../domain/air-quality/types';
import { MockWinterSmogTelemetryAdapter } from './MockWinterSmogTelemetryAdapter';
import { CaaqmsStation, StationRegistry } from './StationRegistry';
import {
  ITelemetryAdapter,
  StationDiurnalProfile,
  StationTelemetryReading,
  TelemetrySource,
} from './types';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
  source: TelemetrySource;
}

interface OpenMeteoCurrentResponse {
  time: string;
  pm2_5: number;
  pm10: number;
  nitrogen_dioxide: number;
  sulphur_dioxide: number;
  carbon_monoxide: number; // in ug/m3
  ozone: number;
  ammonia: number;
}

export class LiveTelemetryAdapter implements ITelemetryAdapter {
  private readonly cache = new Map<string, CacheEntry<unknown>>();
  private readonly cacheTtlMs: number;
  private readonly timeoutMs: number;
  private readonly mockAdapter: MockWinterSmogTelemetryAdapter;

  constructor(options?: {
    cacheTtlMs?: number;
    timeoutMs?: number;
    mockAdapter?: MockWinterSmogTelemetryAdapter;
  }) {
    this.cacheTtlMs = options?.cacheTtlMs ?? 15 * 60 * 1000; // 15 minutes default
    this.timeoutMs = options?.timeoutMs ?? 4000;             // 4s timeout default
    this.mockAdapter = options?.mockAdapter ?? new MockWinterSmogTelemetryAdapter();
  }

  public clearCache(): void {
    this.cache.clear();
  }

  private getFromCache<T>(key: string): T | null {
    const entry = this.cache.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;
    if (Date.now() >= entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return entry.data;
  }

  private setCache<T>(key: string, data: T, ttlMs: number, source: TelemetrySource): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttlMs,
      source,
    });
  }

  private buildApiUrl(lat: number, lon: number): string {
    const baseUrl = 'https://air-quality-api.open-meteo.com/v1/air-quality';
    const params = new URLSearchParams({
      latitude: lat.toFixed(4),
      longitude: lon.toFixed(4),
      current: 'pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,ozone,ammonia',
      hourly: 'pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,ozone,ammonia,boundary_layer_height',
      timezone: 'Asia/Kolkata',
    });
    return `${baseUrl}?${params.toString()}`;
  }

  private parseCurrentPayload(
    station: CaaqmsStation,
    cur: OpenMeteoCurrentResponse,
    hour: number
  ): StationTelemetryReading {
    const pollutants: Required<PollutantReadings> = {
      pm25: Math.round(cur.pm2_5 ?? station.winterBaselinePm25),
      pm10: Math.round(cur.pm10 ?? station.winterBaselinePm10),
      no2: Math.round(cur.nitrogen_dioxide ?? station.winterBaselineNo2),
      so2: Math.round(cur.sulphur_dioxide ?? 25),
      co: Number(((cur.carbon_monoxide ?? 2500) / 1000).toFixed(1)),
      o3: Math.round(cur.ozone ?? 30),
      nh3: Math.round(cur.ammonia ?? 35),
      pb: station.isPollutionHotspot ? 0.35 : 0.18,
    };

    const aqiResult = CpcbAqiCalculator.calculateCompositeAqi(pollutants);
    const diurnalPoint = DiurnalInversionModel.calculateDiurnalPoint(hour);

    return {
      stationId: station.stationId,
      stationName: station.stationName,
      timestamp: cur.time ? `${cur.time}:00Z` : new Date().toISOString(),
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
      source: 'live',
    };
  }

  private async fetchWithTimeout(url: string): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      return response;
    } catch (err) {
      clearTimeout(timeoutId);
      throw err;
    }
  }

  public async getStationTelemetry(stationId: string, targetHour?: number): Promise<StationTelemetryReading> {
    const station = StationRegistry.getStationById(stationId) ?? StationRegistry.getAllStations()[0];
    const hour = targetHour !== undefined ? ((targetHour % 24) + 24) % 24 : new Date().getHours();
    const cacheKey = `reading:${station.stationId}:h:${hour}`;

    const cached = this.getFromCache<StationTelemetryReading>(cacheKey);
    if (cached) return cached;

    try {
      const url = this.buildApiUrl(station.coordinates.latitude, station.coordinates.longitude);
      const res = await this.fetchWithTimeout(url);
      if (!res.ok) throw new Error(`Open-Meteo API HTTP error ${res.status}`);

      const data = await res.json();
      if (!data?.current) throw new Error('Malformed Open-Meteo payload');

      const reading = this.parseCurrentPayload(station, data.current, hour);
      this.setCache(cacheKey, reading, this.cacheTtlMs, 'live');
      return reading;
    } catch {
      // Graceful fallback to mock adapter
      const fallback = await this.mockAdapter.computeReadingForHour(station, hour);
      const annotated: StationTelemetryReading = { ...fallback, source: 'mock_fallback' };
      this.setCache(cacheKey, annotated, Math.min(this.cacheTtlMs, 300000), 'mock_fallback');
      return annotated;
    }
  }

  public async getStationDiurnalProfile(stationId: string): Promise<StationDiurnalProfile> {
    const station = StationRegistry.getStationById(stationId) ?? StationRegistry.getAllStations()[0];
    const cacheKey = `diurnal:${station.stationId}`;
    const cached = this.getFromCache<StationDiurnalProfile>(cacheKey);
    if (cached) return cached;

    try {
      const currentReading = await this.getStationTelemetry(stationId);
      const profile = await this.mockAdapter.getStationDiurnalProfile(stationId);
      const composite: StationDiurnalProfile = {
        ...profile,
        station,
        currentReading,
      };
      this.setCache(cacheKey, composite, this.cacheTtlMs, currentReading.source);
      return composite;
    } catch {
      return this.mockAdapter.getStationDiurnalProfile(stationId);
    }
  }

  public async getAllStationsCurrentTelemetry(targetHour?: number): Promise<StationTelemetryReading[]> {
    const stations = StationRegistry.getAllStations();
    const cacheKey = `all_stations:h:${targetHour ?? 'current'}`;
    const cached = this.getFromCache<StationTelemetryReading[]>(cacheKey);
    if (cached) return cached;

    const readings = await Promise.all(
      stations.map((s) => this.getStationTelemetry(s.stationId, targetHour))
    );
    this.setCache(cacheKey, readings, this.cacheTtlMs, readings[0]?.source ?? 'mock_fallback');
    return readings;
  }
}
