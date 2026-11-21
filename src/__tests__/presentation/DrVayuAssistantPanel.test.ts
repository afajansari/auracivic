import { describe, it, expect, beforeEach } from 'vitest';
import { useRootStore } from '@/presentation/stores';

describe('DrVayuAssistantPanel Store & Chat Lifecycle', () => {
  beforeEach(() => {
    useRootStore.getState().clearChat();
  });

  it('initializes with Dr. Vayu welcome greeting and standard citations', () => {
    const messages = useRootStore.getState().messages;
    expect(messages.length).toBeGreaterThanOrEqual(1);

    const greeting = messages[0];
    expect(greeting.role).toBe('assistant');
    expect(greeting.content).toContain('Namaste. I am Dr. Vayu');
    expect(greeting.citations).toContain('CPCB NAQI Standards 2014');
  });

  it('adds user message to chat history and resets error state', () => {
    const store = useRootStore.getState();
    const userMsgId = store.addUserMessage('How can I protect my 6-month-old infant today?');

    const updatedMessages = useRootStore.getState().messages;
    const userMsg = updatedMessages.find((m) => m.id === userMsgId);

    expect(userMsg).toBeDefined();
    expect(userMsg?.role).toBe('user');
    expect(userMsg?.content).toContain('6-month-old infant');
    expect(useRootStore.getState().error).toBeNull();
  });

  it('manages streaming lifecycle: start, append tokens, append CoT, complete stream', () => {
    const store = useRootStore.getState();
    const assistantMsgId = `assistant-${Date.now()}`;

    // 1. Start stream
    store.startAssistantStream(assistantMsgId);
    expect(useRootStore.getState().isStreaming).toBe(true);
    expect(useRootStore.getState().currentStreamingMessageId).toBe(assistantMsgId);

    // 2. Append CoT step
    store.appendCotStep('Evaluating nocturnal inversion height: 110m (Critical Trapping)');
    expect(useRootStore.getState().activeCotSteps).toContain(
      'Evaluating nocturnal inversion height: 110m (Critical Trapping)'
    );

    // 3. Append streaming text tokens
    store.appendStreamToken('Keep all bedroom windows ');
    store.appendStreamToken('sealed before 09:30 AM.');
    expect(useRootStore.getState().streamingTokenBuffer).toBe(
      'Keep all bedroom windows sealed before 09:30 AM.'
    );

    // 4. Complete stream
    store.completeAssistantStream();
    expect(useRootStore.getState().isStreaming).toBe(false);
    expect(useRootStore.getState().currentStreamingMessageId).toBeNull();

    const finalizedMsg = useRootStore.getState().messages.find((m) => m.id === assistantMsgId);
    expect(finalizedMsg?.content).toBe('Keep all bedroom windows sealed before 09:30 AM.');
    expect(finalizedMsg?.cotReasoning).toContain(
      'Evaluating nocturnal inversion height: 110m (Critical Trapping)'
    );
  });

  it('toggles Web Audio API harmonic chime preference', () => {
    expect(useRootStore.getState().audioChimeEnabled).toBe(true);

    useRootStore.getState().setAudioChimeEnabled(false);
    expect(useRootStore.getState().audioChimeEnabled).toBe(false);

    useRootStore.getState().setAudioChimeEnabled(true);
    expect(useRootStore.getState().audioChimeEnabled).toBe(true);
  });

  it('handles streaming error gracefully', () => {
    const store = useRootStore.getState();
    store.startAssistantStream('msg-error-test');
    store.setStreamingError('SSE network connection reset');

    expect(useRootStore.getState().isStreaming).toBe(false);
    expect(useRootStore.getState().currentStreamingMessageId).toBeNull();
    expect(useRootStore.getState().error).toBe('SSE network connection reset');
  });

  it('contains quick prompt suggestions for rapid inquiry', () => {
    const prompts = useRootStore.getState().quickPromptSuggestions;
    expect(prompts.length).toBeGreaterThanOrEqual(4);
    expect(prompts.some((p) => p.includes('infant'))).toBe(true);
    expect(prompts.some((p) => p.includes('Corsi-Rosenthal'))).toBe(true);
  });
});
