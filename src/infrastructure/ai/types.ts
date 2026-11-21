import { CleanAirRecommendation } from '@/presentation/stores/assistantChatSlice';
import { FamilyAirProfile } from '@/domain/persona/types';

export interface LlmChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatEndpointRequestBody {
  messages: LlmChatMessage[];
  familyProfile?: FamilyAirProfile;
  activeStationId?: string;
  currentHour?: number;
  stream?: boolean;
}

export interface SseCotPayload {
  step: string;
}

export interface SseTokenPayload {
  text: string;
}

export interface SseRecommendationPayload extends CleanAirRecommendation {}

export interface SseDonePayload {
  status: 'complete';
  timestamp: string;
}
