import { DrVayuPromptBuilder } from './DrVayuPrompt';
import { FallbackReasoningEngine } from './FallbackReasoningEngine';
import { LlmChatMessage } from './types';
import { FamilyAirProfile } from '@/domain/persona/types';
import { StationTelemetryReading } from '@/infrastructure/telemetry/types';
import { StationRegistry } from '@/infrastructure/telemetry/StationRegistry';

export class OpenRouterClient {
  private readonly apiKey: string | undefined;
  private readonly model: string;

  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY;
    this.model = process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-exp:free';
  }

  public isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 0);
  }

  private createFallbackResponse(
    userMessage: string,
    familyProfile?: FamilyAirProfile,
    stationReading?: StationTelemetryReading,
    currentHour?: number
  ): Response {
    const stream = FallbackReasoningEngine.createReadableStream({
      userMessage,
      familyProfile,
      stationReading,
      currentHour,
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  }

  public async createStreamingChatResponse(options: {
    messages: LlmChatMessage[];
    familyProfile?: FamilyAirProfile;
    stationReading?: StationTelemetryReading;
    currentHour?: number;
  }): Promise<Response> {
    const { messages, familyProfile, stationReading, currentHour } = options;
    const userMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || 'Clean air guidance';

    if (!this.isConfigured()) {
      return this.createFallbackResponse(userMsg, familyProfile, stationReading, currentHour);
    }

    try {
      const station = stationReading ? StationRegistry.getStationById(stationReading.stationId) : undefined;
      const systemPrompt = DrVayuPromptBuilder.buildContextualPrompt({
        familyProfile,
        station,
        reading: stationReading,
        currentHour,
      });

      const apiResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://auracivic.local',
          'X-Title': 'AuraCivic Smog Assistant',
        },
        body: JSON.stringify({
          model: this.model,
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          stream: true,
          temperature: 0.3,
        }),
      });

      if (!apiResponse.ok || !apiResponse.body) {
        throw new Error(`OpenRouter HTTP ${apiResponse.status}`);
      }

      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      const reader = apiResponse.body.getReader();
      let streamBuffer = '';

      const transformStream = new ReadableStream({
        async pull(controller) {
          const { done, value } = await reader.read();
          if (done) {
            controller.enqueue(encoder.encode(`event: done\ndata: ${JSON.stringify({ status: 'complete' })}\n\n`));
            controller.close();
            return;
          }

          streamBuffer += decoder.decode(value, { stream: true });
          const lines = streamBuffer.split('\n');
          streamBuffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data: ') || trimmed === 'data: [DONE]') continue;
            try {
              const json = JSON.parse(trimmed.slice(6));
              const text = json.choices?.[0]?.delta?.content || '';
              if (text) {
                controller.enqueue(encoder.encode(`event: token\ndata: ${JSON.stringify({ text })}\n\n`));
              }
            } catch {
              // Ignore partial JSON
            }
          }
        },
      });

      return new Response(transformStream, {
        headers: {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          'Connection': 'keep-alive',
          'X-Accel-Buffering': 'no',
        },
      });
    } catch {
      return this.createFallbackResponse(userMsg, familyProfile, stationReading, currentHour);
    }
  }
}
