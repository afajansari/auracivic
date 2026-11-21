'use client';

import React from 'react';
import { SendHorizontal, Square } from 'lucide-react';

export interface ChatInputComposerProps {
  inputText: string;
  isStreaming: boolean;
  audioChimeEnabled: boolean;
  onChangeInput: (text: string) => void;
  onSendMessage: (text: string) => void;
  onStopStreaming: () => void;
}

export const ChatInputComposer: React.FC<ChatInputComposerProps> = ({
  inputText,
  isStreaming,
  audioChimeEnabled,
  onChangeInput,
  onSendMessage,
  onStopStreaming,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage(inputText);
    }
  };

  return (
    <div className="p-3 bg-card border-t border-border">
      <div className="relative flex items-end gap-2 rounded-xl border border-input bg-background/80 p-1.5 focus-within:ring-2 focus-within:ring-primary focus-within:border-primary transition-all">
        <textarea
          value={inputText}
          onChange={(e) => onChangeInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask Dr. Vayu about smog safety, DIY air purifiers, infant care, or GRAP rules..."
          disabled={isStreaming}
          rows={2}
          className="flex-1 max-h-32 resize-none bg-transparent px-2.5 py-1 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-50"
        />

        {isStreaming ? (
          <button
            type="button"
            onClick={onStopStreaming}
            aria-label="Stop generating response"
            className="p-2 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
          >
            <Square className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSendMessage(inputText)}
            disabled={!inputText.trim()}
            aria-label="Send message"
            className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <SendHorizontal className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="flex items-center justify-between px-1 pt-1.5 text-[10px] text-muted-foreground font-mono">
        <span>Press Enter to send, Shift+Enter for new line</span>
        <span>Web Audio Harmonic Chime: {audioChimeEnabled ? 'Active' : 'Muted'}</span>
      </div>
    </div>
  );
};
