export type OutcomeKind = 'safe' | 'partial' | 'scammed';

export interface ClueDef {
  id: string;
  title: string;
  /** 一句话解释为什么可疑 */
  detail: string;
}

export interface OutcomeDef {
  kind: OutcomeKind;
  title: string;
  detail: string;
  /** 例如 '-¥268' */
  loss?: string;
}

export interface LevelProps {
  api: LevelApi;
}

export interface LevelDefinition {
  id: string;
  order: number;
  stage: 1 | 2 | 3;
  title: string;
  /** 开局一句话 */
  intro: string;
  /** 本关结束后去下一关的衔接句 */
  transition: string;
  clues: ClueDef[];
  outcomes: Record<string, OutcomeDef>;
  realCase: {
    text: string;
    source: string;
  };
  takeaway: string;
  advice: string;
  caseIds: string[];
  backdrop?: string;
  preload?: string[];
  load: () => Promise<{ default: React.ComponentType<LevelProps> }>;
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

export interface LevelAudio {
  playVoice: (src: string, opts?: { onEnded?: () => void }) => void;
  stopVoice: () => void;
}

export interface LevelApi {
  markClue: (id: string) => void;
  finish: (outcomeId: string) => void;
  isClueFound: (id: string) => boolean;
  foundClueIds: string[];
  sfx: LevelSfx;
  audio: LevelAudio;
}

export interface LevelResult {
  levelId: string;
  outcomeId: string;
  outcomeKind: OutcomeKind;
  foundClueIds: string[];
  totalClues: number;
  durationMs: number;
  completedAt: number;
}
