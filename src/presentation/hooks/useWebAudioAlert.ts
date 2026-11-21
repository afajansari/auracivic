'use client';

import { useRef, useCallback, useEffect } from 'react';
import { useRootStore } from '@/presentation/stores';

let sharedAudioContext: AudioContext | null = null;

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!sharedAudioContext) {
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtxClass) {
      sharedAudioContext = new AudioCtxClass();
    }
  }
  return sharedAudioContext;
}

function scheduleChimeTones(
  ctx: AudioContext,
  masterGain: GainNode,
  onDone: () => void
): void {
  const now = ctx.currentTime;
  masterGain.gain.setValueAtTime(0, now);

  // Tone 1: C5 (523.25 Hz)
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(523.25, now);
  gain1.gain.setValueAtTime(0.0001, now);
  gain1.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
  gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
  osc1.connect(gain1);
  gain1.connect(masterGain);

  // Tone 2: E5 (659.25 Hz)
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(659.25, now + 0.11);
  gain2.gain.setValueAtTime(0.0001, now + 0.11);
  gain2.gain.exponentialRampToValueAtTime(0.22, now + 0.13);
  gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
  osc2.connect(gain2);
  gain2.connect(masterGain);

  masterGain.gain.setValueAtTime(0.8, now);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

  osc1.start(now);
  osc1.stop(now + 0.13);
  osc2.start(now + 0.11);
  osc2.stop(now + 0.4);

  osc2.onended = () => {
    try {
      osc1.disconnect();
      osc2.disconnect();
      gain1.disconnect();
      gain2.disconnect();
      masterGain.disconnect();
    } catch {
      // Disconnect silence
    } finally {
      onDone();
    }
  };
}

export interface WebAudioAlertHook {
  playUrgentAlertChime: () => Promise<boolean>;
  isAudioSupported: boolean;
  unlockAudio: () => Promise<void>;
}

export function useWebAudioAlert(): WebAudioAlertHook {
  const isPlayingRef = useRef<boolean>(false);
  const audioChimeEnabled = useRootStore((s) => s.audioChimeEnabled);

  const unlockAudio = useCallback(async () => {
    try {
      const ctx = getSharedAudioContext();
      if (ctx && ctx.state === 'suspended') {
        await ctx.resume();
      }
    } catch {
      // Graceful silence
    }
  }, []);

  const playUrgentAlertChime = useCallback(async (): Promise<boolean> => {
    if (!audioChimeEnabled || isPlayingRef.current) return false;

    const ctx = getSharedAudioContext();
    if (!ctx) return false;

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      isPlayingRef.current = true;
      const masterGain = ctx.createGain();
      masterGain.connect(ctx.destination);

      scheduleChimeTones(ctx, masterGain, () => {
        isPlayingRef.current = false;
      });
      return true;
    } catch {
      isPlayingRef.current = false;
      return false;
    }
  }, [audioChimeEnabled]);

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
    };
  }, []);

  return {
    playUrgentAlertChime,
    isAudioSupported: typeof window !== 'undefined' && !!(window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext),
    unlockAudio,
  };
}
