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
}

export const FIXED_CLOSING_MESSAGE =
  'AI技术日益发展，为我们带来便利的同时也给坏人可乘之机。随着AI的发展，我设计的关卡中的漏洞可能会越来越少，也需要我们更好的辨别能力。\n本游戏借助AI制作';

export function getGrade(score: number): GradeInfo {
  if (score >= 90) return { letter: 'S', title: '火眼金睛' };
  if (score >= 78) return { letter: 'A', title: '反诈达人' };
  if (score >= 62) return { letter: 'B', title: '稳中有防' };
  if (score >= 45) return { letter: 'C', title: '仍需警惕' };
  return { letter: 'D', title: '高危体质' };
}

const WEAK_STAGE_TEMPLATES: Record<1 | 2 | 3, (scammed: number) => string> = {
  1: (scammed) =>
    scammed > 0
      ? `7 关里踩了 ${scammed} 次坑。最容易大意的是日常操作：班级群里发来的收款码、搜索框最上面的第一条结果，越熟悉越容易直接点下去。`
      : '你没掉进坑，但日常操作里漏掉了一些可疑点。群通知和下载入口，动手前多看一眼发件人和网址。',
  2: (scammed) =>
    scammed > 0
      ? `7 关里踩了 ${scammed} 次坑。薄弱处卡在赚钱和求职：日结高薪、插电躺赚、急着入职的面试，越戳焦虑的局越要慢半拍。`
      : '面对兼职、硬件创业和远程面试，你守住了底线，但还有几处细节没查出来。遇到先交钱或共享屏幕，直接停手。',
  3: (scammed) =>
    scammed > 0
      ? `7 关里踩了 ${scammed} 次坑。最难防的是熟人的声音和脸——声音能克隆、视频能换脸，微信里哪怕看着再像，牵涉转账也得换条线回拨。`
      : '熟人语音和视频这两关你没被骗，只是漏了几个细节。以后遇到亲友急着借钱，直接打通信录里原本的手机号。',
};

const ALL_STRONG_TEMPLATE = (scammed: number) =>
  scammed === 0
    ? '七个瞬间一次没踩坑。从群聊收费、仿冒官网到换脸来电，你都能先查证再动手。'
    : `大部分套路都没骗到你，但在压力下还是失手了 ${scammed} 次。下次心里一急，反而更该停十秒。`;

const GENERIC_ADVICE: AdviceItem[] = [
  {
    levelId: 'generic-1',
    levelTitle: '动钱前换渠道问一句',
    text: '凡是群里、新号或视频里催着立刻转账、共享屏幕、报验证码的，挂掉后直接打原手机号核实。',
    caseId: 'official-tools',
  },
  {
    levelId: 'generic-2',
    levelTitle: '不信先交钱的赚钱路子',
    text: '保证金、分期培训贷、两千多块插电赚 Token 的机器，换什么 AI 名头本质都是先收你的钱。',
    caseId: 'case-ai-host',
  },
  {
    levelId: 'generic-3',
    levelTitle: '眼见耳听都不再算凭据',
    text: '几秒语音就能复刻声线，实时换脸也能装熟人。做动作测试只是辅助，真正稳妥的是独立回拨。',
    caseId: 'case-deepfake-call',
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
          foundClueIds: result.foundClueIds,
          totalClues: level.clues.length,
        })
      : 0;
    return { level, result, score };
  });

  const totalScore = averageScores(levelBreakdown.map((item) => item.score));
  const grade = getGrade(totalScore);
  const scammedCount = levelBreakdown.filter(
    (item) => item.result?.outcomeKind === 'scammed'
  ).length;

  const stageScores = computeStageScores(
    levelBreakdown.map((item) => ({
      stage: item.level.stage,
      score: item.score,
    }))
  );

  const allPerfect = levelBreakdown.every((item) => item.score === 100);
  let commentary: string;
  if (allPerfect || (scammedCount === 0 && stageScores.every((s) => s.score >= 88))) {
    commentary = ALL_STRONG_TEMPLATE(scammedCount);
  } else {
    const weakest = [...stageScores].sort((a, b) => a.score - b.score)[0];
    commentary = WEAK_STAGE_TEMPLATES[weakest?.stage ?? 1](scammedCount);
  }

  const weakAdvice: AdviceItem[] = levelBreakdown
    .filter((item) => {
      if (!item.result) return true;
      const missedClue = item.result.foundClueIds.length < item.level.clues.length;
      return item.result.outcomeKind !== 'safe' || missedClue;
    })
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
  };
}
