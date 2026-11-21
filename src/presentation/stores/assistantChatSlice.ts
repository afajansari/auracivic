import { StateCreator } from 'zustand';
import type { RootStore } from './index';

export interface CleanAirRecommendation {
  recommendationId: string;
  title: string;
  category: 'daily_routine' | 'indoor_iaq_hack' | 'sustainable_alternative' | 'vulnerable_care';
  actionUrgency: 'immediate' | 'planned_routine' | 'emergency_curb';
  targetTimeWindow: string;
  actionSteps: string[];
  scientificRationale: string;
  directImpact: {
    indoorPm25ReductionPct: number;
    avoidedPersonalDoseUg: number;
    communityEmissionCutKgCo2e: number;
    statutoryGrapAlignment: 'GRAP I' | 'GRAP II' | 'GRAP III' | 'GRAP IV' | 'Standard';
  };
  lowCostAlternativeHack?: {
    title: string;
    estimatedCostInr: number;
    effectivenessRatingPct: number;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  cotReasoning?: string[];
  recommendations?: CleanAirRecommendation[];
  citations?: string[];
  audioAlertTriggered?: boolean;
}

export interface AssistantChatState {
  messages: ChatMessage[];
  isStreaming: boolean;
  currentStreamingMessageId: string | null;
  streamingTokenBuffer: string;
  activeCotSteps: string[];
  activeRecommendations: CleanAirRecommendation[];
  quickPromptSuggestions: string[];
  audioChimeEnabled: boolean;
  error: string | null;
}

export interface AssistantChatActions {
  addUserMessage: (content: string) => string;
  startAssistantStream: (messageId: string) => void;
  appendStreamToken: (token: string) => void;
  appendCotStep: (step: string) => void;
  addRecommendationCard: (card: CleanAirRecommendation) => void;
  completeAssistantStream: (finalContent?: string) => void;
  setStreamingError: (error: string) => void;
  setAudioChimeEnabled: (enabled: boolean) => void;
  clearChat: () => void;
}

export type AssistantChatSlice = AssistantChatState & AssistantChatActions;

const INITIAL_GREETING: ChatMessage = {
  id: 'msg-dr-vayu-welcome',
  role: 'assistant',
  content:
    'Namaste. I am Dr. Vayu, your civic clean air and winter smog mitigation assistant. How can I assist you and your family today?',
  timestamp: new Date().toISOString(),
  cotReasoning: [
    'Initialized meteorological telemetry for Delhi NCR winter basin.',
    'Assessing diurnal inversion layer dynamics and active CAAQMS stations.',
  ],
  recommendations: [],
  citations: ['CPCB NAQI Standards 2014', 'WHO Global Air Quality Guidelines 2021'],
};

const DEFAULT_PROMPTS = [
  'How do I protect my infant during the 7 AM smog peak?',
  'Build a DIY Corsi-Rosenthal box filter under ₹1,500',
  'What are the GRAP Stage IV restrictions today?',
  'Safe outdoor walking window for asthmatics',
];

export const createAssistantChatSlice: StateCreator<
  RootStore,
  [],
  [],
  AssistantChatSlice
> = (set) => ({
  messages: [INITIAL_GREETING],
  isStreaming: false,
  currentStreamingMessageId: null,
  streamingTokenBuffer: '',
  activeCotSteps: [],
  activeRecommendations: [],
  quickPromptSuggestions: DEFAULT_PROMPTS,
  audioChimeEnabled: true,
  error: null,

  addUserMessage: (content: string) => {
    const id = `user-${Date.now()}`;
    const userMessage: ChatMessage = {
      id,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      error: null,
    }));

    return id;
  },

  startAssistantStream: (messageId: string) => {
    const placeholderMsg: ChatMessage = {
      id: messageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      cotReasoning: [],
      recommendations: [],
    };

    set((state) => ({
      isStreaming: true,
      currentStreamingMessageId: messageId,
      streamingTokenBuffer: '',
      activeCotSteps: [],
      activeRecommendations: [],
      messages: [...state.messages, placeholderMsg],
      error: null,
    }));
  },

  appendStreamToken: (token: string) => {
    set((state) => {
      const newBuffer = state.streamingTokenBuffer + token;
      const targetId = state.currentStreamingMessageId;
      if (!targetId) return { streamingTokenBuffer: newBuffer };

      const updatedMessages = state.messages.map((m) =>
        m.id === targetId ? { ...m, content: newBuffer } : m
      );

      return {
        streamingTokenBuffer: newBuffer,
        messages: updatedMessages,
      };
    });
  },

  appendCotStep: (step: string) => {
    set((state) => {
      const updatedCot = [...state.activeCotSteps, step];
      const targetId = state.currentStreamingMessageId;
      if (!targetId) return { activeCotSteps: updatedCot };

      const updatedMessages = state.messages.map((m) =>
        m.id === targetId ? { ...m, cotReasoning: updatedCot } : m
      );

      return {
        activeCotSteps: updatedCot,
        messages: updatedMessages,
      };
    });
  },

  addRecommendationCard: (card: CleanAirRecommendation) => {
    set((state) => {
      const updatedRecs = [...state.activeRecommendations, card];
      const targetId = state.currentStreamingMessageId;
      if (!targetId) return { activeRecommendations: updatedRecs };

      const updatedMessages = state.messages.map((m) =>
        m.id === targetId ? { ...m, recommendations: updatedRecs } : m
      );

      return {
        activeRecommendations: updatedRecs,
        messages: updatedMessages,
      };
    });
  },

  completeAssistantStream: (finalContent?: string) => {
    set((state) => {
      const targetId = state.currentStreamingMessageId;
      if (!targetId) {
        return { isStreaming: false, currentStreamingMessageId: null };
      }

      const content = finalContent ?? state.streamingTokenBuffer;
      const updatedMessages = state.messages.map((m) =>
        m.id === targetId ? { ...m, content } : m
      );

      return {
        isStreaming: false,
        currentStreamingMessageId: null,
        streamingTokenBuffer: '',
        messages: updatedMessages,
      };
    });
  },

  setStreamingError: (error: string) => {
    set({
      isStreaming: false,
      currentStreamingMessageId: null,
      error,
    });
  },

  setAudioChimeEnabled: (enabled: boolean) => {
    set({ audioChimeEnabled: enabled });
  },

  clearChat: () => {
    set({
      messages: [INITIAL_GREETING],
      isStreaming: false,
      currentStreamingMessageId: null,
      streamingTokenBuffer: '',
      activeCotSteps: [],
      activeRecommendations: [],
      error: null,
    });
  },
});
