'use client';

import React, { useState } from 'react';
import { Copy, Check, X, FileText } from 'lucide-react';

export interface RwaPledgeModalProps {
  isOpen: boolean;
  charterText: string;
  rwaName: string;
  onClose: () => void;
  onChangeRwaName: (name: string) => void;
}

export const RwaPledgeModal: React.FC<RwaPledgeModalProps> = ({
  isOpen,
  charterText,
  rwaName,
  onClose,
  onChangeRwaName,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(charterText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rwa-pledge-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-border/80 pb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            <h3 id="rwa-pledge-title" className="text-base font-bold text-foreground">
              RWA & Community Clean Air Action Charter
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <label htmlFor="rwa-society-input" className="text-xs font-semibold text-muted-foreground">
            Society / RWA Neighborhood Name:
          </label>
          <input
            id="rwa-society-input"
            type="text"
            value={rwaName}
            onChange={(e) => onChangeRwaName(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg border border-input bg-background text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="e.g. Vasant Kunj Sector C RWA"
          />
        </div>

        <textarea
          readOnly
          value={charterText}
          rows={12}
          className="w-full p-3 font-mono text-xs rounded-xl border border-border/80 bg-background text-muted-foreground select-all resize-none focus:outline-none"
        />

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-muted-foreground font-mono">
            Article 21 Fundamental Right to Clean Air
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard' : 'Copy Charter'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
