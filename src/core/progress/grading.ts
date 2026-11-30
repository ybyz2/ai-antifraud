import type { LevelDefinition, LevelResult } from '../levels/types';
import { averageScores, computeStageScores, scoreLevel, type StageScore } from './scoring';

export type GradeLetter = 'S' | 'A' | 'B' | 'C' | 'D';

export interface GradeInfo {
  letter: GradeLetter;
  title: string;
}

export interface AdviceItem {
  levelId: string;
  levelTitle: string;
  text: string;
  caseId: string;
}

export interface EvaluationReport {
  totalScore: number;
  grade: GradeInfo;
  commentary: string;
  stageScores: StageScore[];
  levelBreakdown: Array<{
    level: LevelDefinition;
    result?: LevelResult;
    score: number;
  }>;
  adviceList: AdviceItem[];
  scammedCount: number;
  sharpCount: number;
}

export const FIXED_CLOSING_MESSAGE =
  'AI技术日益发展，为我们带来便利的同时也给坏人可乘之机。随着AI的发展，我设计的关卡中的漏洞可能会越来越少，也需要我们更好的辨别能力。\n本游戏借助AI制作';

export function getGrade(score: number): GradeInfo {
  if (score >= 90) return { letter: 'S', title: '洞若观火' };
  if (score >= 78) return { letter: 'A', title: '清醒应对' };
  if (score >= 62) return { letter: 'B', title: '稳中有防' };
  if (score >= 45) return { letter: 'C', title: '易被带偏' };
  return { letter: 'D', title: '高危盲区' };
}

const STAGE_SUMMARIES: Record<1 | 2 | 3, (scammed: number) => string> = {
  1: (scammed) =>
    scammed > 0
      ? `7 幕里失手 ${scammed} 次。最容易松懈的反而是最日常的屏幕——班级群收款码与搜索结果第一条。`
      : '没有中招，但日常操作里还可以多停一秒：群里收费先核人，装软件别关系统防护。',
  2: (scammed) =>
    scammed > 0
      ? `7 幕里失手 ${scammed} 次。卡在赚钱与求职：小额返现、躺赚主机、急着入职，戳中焦虑时最难冷静。`
      : '守住了兼职、硬件和远程面试的底线。遇上“先交钱”或“共享整屏”，直接止步就对了。',
  3: (scammed) =>
    scammed > 0
      ? `7 幕里失手 ${scammed} 次。最难防的是熟人的声线与面孔——声音能克隆，视频能换脸，动钱必须换线回拨。`
      : '挡住了熟人拟声与换脸。真正靠得住的核实方式，永远是打通讯录里原本的手机号。',
};

const GENERIC_ADVICE: AdviceItem[] = [
  {
    levelId: 'g1',
    levelTitle: '动钱前换条线问一句',
    text: '群聊催款、新号借钱、视频急转，挂掉后直接打原手机号核实。',
    caseId: 'case-deepfake-call',
  },
  {
    levelId: 'g2',
    levelTitle: '叫你关杀软的安装包立刻删',
    text: '正规软件不会让你关闭 Windows 安全中心，也不靠“白加黑”夹带陌生 DLL。',
    caseId: 'case-fake-site',
  },
  {
    levelId: 'g3',
    levelTitle: '先给甜头再收钱，一律止损',
    text: '15 元试做返现、120 元首月提现，都是为 3,980 分期或 6,980 升级铺的钩子。',
    caseId: 'case-ai-host',
  },
];

export function evaluateProgress(
  levels: LevelDefinition[],
  results: Record<string, LevelResult>
): EvaluationReport {
  const levelBreakdown = levels.map((level) => {
    const result = results[level.id];
    const score = result
      ? scoreLevel({
          outcomeKind: result.outcomeKind,
          notedSignals: result.notedSignals,
          totalSignals: level.signals.length,
        })
      : 0;
    return { level, result, score };
  });

  const totalScore = averageScores(levelBreakdown.map((item) => item.score));
  const grade = getGrade(totalScore);
  const scammedCount = levelBreakdown.filter(
    (item) => item.result?.outcomeKind === 'scammed'
  ).length;
  const sharpCount = levelBreakdown.filter(
    (item) => item.result?.outcomeKind === 'sharp'
  ).length;

  const stageScores = computeStageScores(
    levelBreakdown.map((item) => ({
      stage: item.level.stage,
      score: item.score,
    }))
  );

  let commentary: string;
  if (scammedCount === 0 && totalScore >= 90) {
    commentary = '七个瞬间全部全身而退。从日常群聊到换脸来电，你习惯先看清表象背后的破绽再动手。';
  } else {
    const weakest = [...stageScores].sort((a, b) => a.score - b.score)[0];
    commentary = STAGE_SUMMARIES[weakest?.stage ?? 1](scammedCount);
  }

  const weakAdvice: AdviceItem[] = levelBreakdown
    .filter((item) => !item.result || item.result.outcomeKind !== 'sharp')
    .slice(0, 4)
    .map((item) => ({
      levelId: item.level.id,
      levelTitle: item.level.title,
      text: item.level.advice,
      caseId: item.level.caseIds[0] ?? 'official-tools',
    }));

  return {
    totalScore,
    grade,
    commentary,
    stageScores,
    levelBreakdown,
    adviceList: weakAdvice.length > 0 ? weakAdvice : GENERIC_ADVICE,
    scammedCount,
    sharpCount,
  };
}
