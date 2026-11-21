import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveTelemetryAdapter } from '../../infrastructure/telemetry/LiveTelemetryAdapter';
import { MockWinterSmogTelemetryAdapter } from '../../infrastructure/telemetry/MockWinterSmogTelemetryAdapter';

describe('LiveTelemetryAdapter', () => {
  let adapter: LiveTelemetryAdapter;
  let mockAdapter: MockWinterSmogTelemetryAdapter;

  beforeEach(() => {
    vi.useFakeTimers();
    mockAdapter = new MockWinterSmogTelemetryAdapter();
    adapter = new LiveTelemetryAdapter({
      cacheTtlMs: 15 * 60 * 1000,
      timeoutMs: 1000,
      mockAdapter,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('fetches live data and converts CO from ug/m3 to mg/m3', async () => {
    const mockApiResponse = {
      current: {
        time: '2026-11-20T10:00',
        pm2_5: 320,
        pm10: 480,
        nitrogen_dioxide: 85,
        sulphur_dioxide: 28,
        carbon_monoxide: 3200, // ug/m3 -> 3.2 mg/m3
        ozone: 40,
        ammonia: 35,
      },
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockApiResponse,
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const reading = await adapter.getStationTelemetry('DL-DPCC-001', 10);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(reading.source).toBe('live');
    expect(reading.pollutants.pm25).toBe(320);
    expect(reading.pollutants.co).toBe(3.2);
    expect(reading.aqi).toBeGreaterThan(300);
  });

  it('serves subsequent requests from 15-minute Edge cache without calling fetch', async () => {
    const mockApiResponse = {
      current: {
        time: '2026-11-20T10:00',
        pm2_5: 320,
        pm10: 480,
        nitrogen_dioxide: 85,
        sulphur_dioxide: 28,
        carbon_monoxide: 3200,
        ozone: 40,
        ammonia: 35,
      },
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockApiResponse,
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const reading1 = await adapter.getStationTelemetry('DL-DPCC-001', 10);
    const reading2 = await adapter.getStationTelemetry('DL-DPCC-001', 10);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(reading1).toEqual(reading2);
  });

  it('refetches when cache TTL expires after 15 minutes', async () => {
    const mockApiResponse = {
      current: {
        time: '2026-11-20T10:00',
        pm2_5: 320,
        pm10: 480,
        nitrogen_dioxide: 85,
        sulphur_dioxide: 28,
        carbon_monoxide: 3200,
        ozone: 40,
        ammonia: 35,
      },
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockApiResponse,
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    await adapter.getStationTelemetry('DL-DPCC-001', 10);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Advance 15 minutes + 1 second
    vi.advanceTimersByTime(15 * 60 * 1000 + 1000);

    await adapter.getStationTelemetry('DL-DPCC-001', 10);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('falls back gracefully to MockWinterSmogTelemetryAdapter on network error', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network error'));
    global.fetch = fetchMock as unknown as typeof fetch;

    const reading = await adapter.getStationTelemetry('DL-DPCC-001', 8);

    expect(reading.source).toBe('mock_fallback');
    expect(reading.stationId).toBe('DL-DPCC-001');
    expect(reading.pollutants.pm25).toBeGreaterThan(400); // Morning peak at Anand Vihar
  });

  it('falls back gracefully to MockWinterSmogTelemetryAdapter on HTTP 500 response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const reading = await adapter.getStationTelemetry('DL-DPCC-002', 8);

    expect(reading.source).toBe('mock_fallback');
    expect(reading.stationId).toBe('DL-DPCC-002');
  });
});
