'use client';

import React from 'react';
import { User, Bot } from 'lucide-react';
import { ChatMessage, CleanAirRecommendation } from '@/presentation/stores/assistantChatSlice';
import { CotReasoningBlock } from './CotReasoningBlock';
import { CleanAirRecommendationCard } from './CleanAirRecommendationCard';

export interface ChatMessageItemProps {
  message: ChatMessage;
  onApplyRoutine?: (rec: CleanAirRecommendation) => void;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ message, onApplyRoutine }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 max-w-[90%] sm:max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
          isUser ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground border border-border'
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-primary" />}
      </div>

      <div className="space-y-2.5 flex-1 overflow-hidden">
        <div
          className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
            isUser ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-card text-card-foreground border border-border rounded-tl-sm shadow-sm'
          }`}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>

        {message.cotReasoning && message.cotReasoning.length > 0 && (
          <CotReasoningBlock steps={message.cotReasoning} />
        )}

        {message.recommendations && message.recommendations.length > 0 && (
          <div className="space-y-3 pt-1">
            {message.recommendations.map((rec) => (
              <CleanAirRecommendationCard key={rec.recommendationId} recommendation={rec} onApplyRoutine={onApplyRoutine} />
            ))}
          </div>
        )}

        {message.citations && message.citations.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px] text-muted-foreground font-mono">
            <span className="font-semibold">References:</span>
            {message.citations.map((cite, cIdx) => (
              <span key={cIdx} className="px-1.5 py-0.5 rounded bg-muted/60 border border-border/50">
                {cite}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
