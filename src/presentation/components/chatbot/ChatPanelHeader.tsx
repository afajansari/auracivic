'use client';

import React from 'react';
import { Bot, ShieldCheck, Volume2, VolumeX, RotateCcw } from 'lucide-react';

export interface ChatPanelHeaderProps {
  audioChimeEnabled: boolean;
  isStreaming: boolean;
  onToggleAudio: () => void;
  onClearChat: () => void;
}

export const ChatPanelHeader: React.FC<ChatPanelHeaderProps> = ({
  audioChimeEnabled,
  isStreaming,
  onToggleAudio,
  onClearChat,
}) => {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-card border-b border-border/80">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
            <Bot className="w-5 h-5" />
          </div>
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-card" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm tracking-tight text-foreground">Dr. Vayu AI Smog Advisory</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-mono border border-primary/20">
              Pediatric Pulmonology & CAQM
            </span>
          </div>
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Evidence-based winter diurnal inversion guidance</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onToggleAudio}
          aria-label={audioChimeEnabled ? 'Mute emergency chime' : 'Enable emergency chime'}
          title={audioChimeEnabled ? 'Audio alerts active (523Hz -> 659Hz chime)' : 'Audio alerts muted'}
          className={`p-2 rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            audioChimeEnabled ? 'bg-primary/10 text-primary border-primary/30 hover:bg-primary/20' : 'bg-muted/40 text-muted-foreground border-border hover:bg-muted'
          }`}
        >
          {audioChimeEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onClearChat}
          disabled={isStreaming}
          aria-label="Clear chat history"
          title="Reset conversation"
          className="p-2 rounded-lg border border-border bg-card hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
