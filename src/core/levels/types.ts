import type { ComponentType } from 'react';

export type OutcomeKind = 'sharp' | 'cautious' | 'scammed';

export interface SignalDef {
  id: string;
  label: string;
  /** 发现这条破绽的瞬间弹出的一句讲解 */
  tip: string;
  /** 线索笔记里未发现时显示的方向提示（不剧透答案） */
  hint: string;
}

export type CoachTone = 'tip' | 'warn' | 'good';

export interface CoachOptions {
  tone?: CoachTone;
  /** 同一个 key 本局只提示一次 */
  key?: string;
  /** 标题，默认按 tone 取 */
  title?: string;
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
  /** 情境教学：玩家注意到或错过线索时的即时提示 */
  coach: (text: string, opts?: CoachOptions) => void;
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
  signals: SignalDef[];
  outcomes: Record<string, OutcomeDef>;
  getArtifact: (outcome: OutcomeDef) => DebriefArtifact;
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
