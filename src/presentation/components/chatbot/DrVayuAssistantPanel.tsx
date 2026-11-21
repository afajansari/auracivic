'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  useRootStore,
  useChatMessages,
  useChatStreaming,
  useUserProfile,
  useCurrentReadings,
  useCurrentAqi,
  useGrapStage,
} from '@/presentation/stores';
import { CleanAirRecommendation } from '@/presentation/stores/assistantChatSlice';
import { CotReasoningBlock } from './CotReasoningBlock';
import { CleanAirRecommendationCard } from './CleanAirRecommendationCard';
import { PromptChips } from './PromptChips';
import { ChatPanelHeader } from './ChatPanelHeader';
import { ChatMessageItem } from './ChatMessageItem';
import { ChatInputComposer } from './ChatInputComposer';
import { useWebAudioAlert } from '@/presentation/hooks/useWebAudioAlert';
import { Bot, AlertCircle, ArrowDown } from 'lucide-react';

export interface DrVayuAssistantPanelProps {
  className?: string;
  onApplyRoutineRecommendation?: (rec: CleanAirRecommendation) => void;
}

export const DrVayuAssistantPanel: React.FC<DrVayuAssistantPanelProps> = ({
  className = '',
  onApplyRoutineRecommendation,
}) => {
  const [inputText, setInputText] = useState('');
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const messages = useChatMessages();
  const { isStreaming, tokenBuffer, activeCot, activeRecs } = useChatStreaming();
  const audioChimeEnabled = useRootStore((s) => s.audioChimeEnabled);
  const error = useRootStore((s) => s.error);

  const addUserMessage = useRootStore((s) => s.addUserMessage);
  const startAssistantStream = useRootStore((s) => s.startAssistantStream);
  const appendStreamToken = useRootStore((s) => s.appendStreamToken);
  const appendCotStep = useRootStore((s) => s.appendCotStep);
  const addRecommendationCard = useRootStore((s) => s.addRecommendationCard);
  const completeAssistantStream = useRootStore((s) => s.completeAssistantStream);
  const setStreamingError = useRootStore((s) => s.setStreamingError);
  const setAudioChimeEnabled = useRootStore((s) => s.setAudioChimeEnabled);
  const clearChat = useRootStore((s) => s.clearChat);

  const profile = useUserProfile();
  const readings = useCurrentReadings();
  const aqiResult = useCurrentAqi();
  const grapStage = useGrapStage();
  const { playUrgentAlertChime, unlockAudio } = useWebAudioAlert();

  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    setShowScrollBottom(scrollHeight - scrollTop - clientHeight >= 100);
  };

  useEffect(() => {
    if (!showScrollBottom) scrollToBottom(false);
  }, [messages, tokenBuffer, activeCot, showScrollBottom, scrollToBottom]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  const parseSseLine = (line: string) => {
    if (line.startsWith('event: token')) return 'token';
    if (line.startsWith('event: cot')) return 'cot';
    if (line.startsWith('event: recommendation')) return 'recommendation';
    if (line.startsWith('event: done')) return 'done';
    return null;
  };

  const processSseBlock = (block: string) => {
    const lines = block.split('\n');
    let eventType: string | null = null;
    let data = '';
    for (const l of lines) {
      if (l.startsWith('event:')) eventType = l.replace('event:', '').trim();
      else if (l.startsWith('data:')) data = l.replace('data:', '').trim();
    }
    if (!eventType || !data) return;

    if (eventType === 'token') {
      try { appendStreamToken(JSON.parse(data).text ?? data); } catch { appendStreamToken(data); }
    } else if (eventType === 'cot') {
      try { appendCotStep(JSON.parse(data).step ?? data); } catch { appendCotStep(data); }
    } else if (eventType === 'recommendation') {
      try {
        const card = JSON.parse(data) as CleanAirRecommendation;
        addRecommendationCard(card);
        if (card.actionUrgency === 'immediate' || card.actionUrgency === 'emergency_curb') playUrgentAlertChime();
      } catch { /* Ignore malformed JSON */ }
    } else if (eventType === 'done') {
      completeAssistantStream();
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isStreaming) return;

    unlockAudio();
    setInputText('');
    addUserMessage(trimmed);
    startAssistantStream(`asst-${Date.now()}`);

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, { role: 'user', content: trimmed }],
          familyProfile: profile,
          activeStationId: useRootStore.getState().activeStationId,
        }),
        signal: abortController.signal,
      });

      if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}: Failed to reach assistant.`);
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() ?? '';
        for (const block of blocks) {
          if (block.trim()) processSseBlock(block);
        }
      }
      completeAssistantStream();
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') completeAssistantStream();
      else setStreamingError(err instanceof Error ? err.message : 'Connection failed');
    } finally {
      abortControllerRef.current = null;
    }
  };

  return (
    <div className={`flex flex-col h-[650px] w-full max-w-4xl mx-auto rounded-2xl border border-border bg-card text-card-foreground shadow-xl overflow-hidden ${className}`}>
      <ChatPanelHeader
        audioChimeEnabled={audioChimeEnabled}
        isStreaming={isStreaming}
        onToggleAudio={() => setAudioChimeEnabled(!audioChimeEnabled)}
        onClearChat={clearChat}
      />

      <div ref={scrollContainerRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-4 space-y-4 bg-background/30">
        {messages.map((msg) => (
          <ChatMessageItem key={msg.id} message={msg} onApplyRoutine={onApplyRoutineRecommendation} />
        ))}

        {isStreaming && (
          <div className="flex gap-3 max-w-[90%] sm:max-w-[85%] mr-auto">
            <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-primary animate-pulse" />
            </div>
            <div className="space-y-2.5 flex-1 overflow-hidden">
              <div className="p-3.5 rounded-2xl rounded-tl-sm bg-card text-card-foreground border border-border text-xs sm:text-sm leading-relaxed shadow-sm">
                <span className="whitespace-pre-wrap">{tokenBuffer}</span>
                <span className="inline-block w-2 h-4 ml-1 bg-primary align-middle animate-pulse" />
              </div>
              {activeCot && activeCot.length > 0 && <CotReasoningBlock steps={activeCot} isLiveStreaming={true} />}
              {activeRecs && activeRecs.length > 0 && (
                <div className="space-y-3 pt-1">
                  {activeRecs.map((rec) => (
                    <CleanAirRecommendationCard key={rec.recommendationId} recommendation={rec} onApplyRoutine={onApplyRoutineRecommendation} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {showScrollBottom && (
        <button
          type="button"
          onClick={() => scrollToBottom(true)}
          className="self-center -mb-8 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs shadow-lg hover:bg-primary/90 transition-all animate-bounce"
        >
          <ArrowDown className="w-3.5 h-3.5" />
          <span>Scroll to latest</span>
        </button>
      )}

      {!isStreaming && (
        <div className="px-4 py-2 bg-card/60 border-t border-border/50">
          <PromptChips onSelectPrompt={(p) => handleSendMessage(p)} disabled={isStreaming} />
        </div>
      )}

      <ChatInputComposer
        inputText={inputText}
        isStreaming={isStreaming}
        audioChimeEnabled={audioChimeEnabled}
        onChangeInput={setInputText}
        onSendMessage={handleSendMessage}
        onStopStreaming={() => abortControllerRef.current?.abort()}
      />
    </div>
  );
};
