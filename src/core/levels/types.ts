import type { ComponentType } from 'react';

export type OutcomeKind = 'sharp' | 'cautious' | 'scammed';

export interface SignalDef {
  id: string;
  label: string;
  /** 结算时针对已发现破绽展示的讲解 */
  tip: string;
  /** 结算时针对未发现破绽展示的提示 */
  hint: string;
}

export interface OutcomeDef {
  id: string;
  kind: OutcomeKind;
  stamp: string;
  headline: string;
  consequence: string;
  loss?: string;
}

export type DebriefArtifact =
  | {
      type: 'avatar';
      avatar: string;
      title: string;
      value: string;
    }
  | {
      type: 'domains';
      goodDomain: string;
      badDomain: string;
      value: string;
    }
  | {
      type: 'file';
      title: string;
      value: string;
    }
  | {
      type: 'scan';
      thumb: string;
      title: string;
      value: string;
    }
  | {
      type: 'sms';
      title: string;
      code: string;
      state: string;
    }
  | {
      type: 'voice';
      title: string;
      value: string;
    }
  | {
      type: 'face';
      thumb: string;
      title: string;
      value: string;
    };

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
  noteSignal: (id: string) => void;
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
  title: string;
  sceneTime: string;
  device: 'desktop' | 'phone';
  backdrop: string;
  openingLine: string;
  /** 开场白固定分行（每项一行）：预先写死换行位置，打字过程中不会在单行/双行之间跳动 */
  openingLines?: readonly string[];
  signals: SignalDef[];
  outcomes: Record<string, OutcomeDef>;
  getArtifact: (outcome: OutcomeDef) => DebriefArtifact;
  transition: string;
  /** 幕间过渡语固定分行（每项一行）：逐幕单独写死，避免吐字时换行位置来回跳 */
  transitionLines?: readonly [string, string];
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
