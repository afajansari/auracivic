import { NextRequest, NextResponse } from 'next/server';
import { LiveTelemetryAdapter } from '@/infrastructure/telemetry/LiveTelemetryAdapter';
import { DelhiZone, StationRegistry } from '@/infrastructure/telemetry/StationRegistry';

export const runtime = 'nodejs';
export const revalidate = 900;

const CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=300',
  'Content-Type': 'application/json',
};

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const { searchParams } = new URL(req.url);
    const stationId = searchParams.get('stationId');
    const profile = searchParams.get('profile') === 'true';
    const hourParam = searchParams.get('hour');
    const zone = searchParams.get('zone') as DelhiZone | null;
    const hotspotsOnly = searchParams.get('hotspotsOnly') === 'true';

    const targetHour = hourParam !== null ? parseInt(hourParam, 10) : undefined;
    const adapter = new LiveTelemetryAdapter({ cacheTtlMs: 15 * 60 * 1000 });

    if (stationId && profile) {
      const diurnalProfile = await adapter.getStationDiurnalProfile(stationId);
      return NextResponse.json({ success: true, data: diurnalProfile }, { status: 200, headers: CACHE_HEADERS });
    }

    if (stationId) {
      const reading = await adapter.getStationTelemetry(stationId, targetHour);
      return NextResponse.json({ success: true, data: reading }, { status: 200, headers: CACHE_HEADERS });
    }

    let readings = await adapter.getAllStationsCurrentTelemetry(targetHour);
    if (zone && zone !== ('ALL' as DelhiZone)) {
      const zoneStationIds = new Set(StationRegistry.getStationsByZone(zone).map((s) => s.stationId));
      readings = readings.filter((r) => zoneStationIds.has(r.stationId));
    }
    if (hotspotsOnly) {
      readings = readings.filter((r) => r.isHotspot);
    }

    return NextResponse.json(
      { success: true, count: readings.length, timestamp: new Date().toISOString(), data: readings },
      { status: 200, headers: CACHE_HEADERS }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Telemetry fetch failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
