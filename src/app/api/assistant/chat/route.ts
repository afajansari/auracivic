import { NextRequest } from 'next/server';
import { OpenRouterClient } from '@/infrastructure/ai/OpenRouterClient';
import { LiveTelemetryAdapter } from '@/infrastructure/telemetry/LiveTelemetryAdapter';
import { ChatEndpointRequestBody } from '@/infrastructure/ai/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const body = (await req.json()) as ChatEndpointRequestBody;

    if (!body.messages || !Array.isArray(body.messages) || body.messages.length === 0) {
      return new Response(JSON.stringify({ error: 'Messages array is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const stationId = body.activeStationId || body.familyProfile?.preferredStationId || 'DL-DPCC-001';
    const currentHour = body.currentHour !== undefined ? body.currentHour : new Date().getHours();

    const telemetryAdapter = new LiveTelemetryAdapter();
    const stationReading = await telemetryAdapter.getStationTelemetry(stationId, currentHour);

    const client = new OpenRouterClient();
    return await client.createStreamingChatResponse({
      messages: body.messages,
      familyProfile: body.familyProfile,
      stationReading,
      currentHour,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
