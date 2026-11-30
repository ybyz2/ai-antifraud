import type { ComponentType } from 'react';

export type OutcomeKind = 'sharp' | 'cautious' | 'scammed';

export interface SignalDef {
  id: string;
  label: string;
}

export interface OutcomeDef {
  id: string;
  kind: OutcomeKind;
  stamp: string;
  headline: string;
  consequence: string;
  loss?: string;
}

export interface LevelSfx {
  pop: () => void;
  notify: () => void;
  ringtoneStart: () => void;
  ringtoneStop: () => void;
  success: () => void;
  fail: () => void;
  glitch: () => void;
  typing: () => void;
}

export interface PlayVoiceOptions {
  onEnded?: () => void;
}

export interface LevelAudio {
  playVoice: (src: string, opts?: PlayVoiceOptions) => void;
  stopVoice: () => void;
}

export interface LevelApi {
  /** Silently log a natural verification/inspection action taken by the player */
  noteSignal: (id: string) => void;
  /** Quiet contextual whisper shown softly in the gallery margin (phone stages) */
  setWhisper: (text: string | null) => void;
  /** Complete the level with a natural outcome */
  finish: (outcomeId: string) => void;
  sfx: LevelSfx;
  audio: LevelAudio;
}

export interface LevelProps {
  api: LevelApi;
}

export interface LevelDefinition {
  id: string;
  order: number;
  stage: 1 | 2 | 3;
  stageName: string;
  title: string;
  sceneTime: string;
  device: 'desktop' | 'phone';
  /** One short sentence shown when entering the scene */
  openingLine: string;
  /** Quiet whisper shown only if the player pauses for 14s */
  idleWhisper: string;
  /** Key facts for the concise post-level debrief (never shown as a counter during play) */
  signals: SignalDef[];
  outcomes: Record<string, OutcomeDef>;
  /** Single crisp line citing the real-world news case */
  realCaseLine: string;
  /** Concise actionable takeaway shown on ResultPage if needed */
  advice: string;
  /** Bridge sentence between this level and the next */
  transition: string;
  caseIds: string[];
  preload?: string[];
  load: () => Promise<{ default: ComponentType<LevelProps> }>;
}

export interface LevelResult {
  levelId: string;
  outcomeId: string;
  outcomeKind: OutcomeKind;
  notedSignals: string[];
  totalSignals: number;
  durationMs: number;
  completedAt: number;
}
