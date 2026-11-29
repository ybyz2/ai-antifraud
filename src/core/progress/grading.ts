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
      ? `你在本轮共踩中 ${scammed} 次陷阱，最薄弱的是「日常操作盲区」——熟人群通知与搜索引擎置顶结果最容易让人放松戒心。`
      : '你在日常群聊与下载入口仍漏掉部分异常信号，面对“日常操作盲区”建议养成先验明来源再动手点击的习惯。',
  2: (scammed) =>
    scammed > 0
      ? `你在本轮共踩中 ${scammed} 次陷阱，最容易在「赚钱与求职焦虑」场景下松动——高日薪、躺赚算力和先交费的承诺往往是精准收割。`
      : '面对兼职、硬件创业与远程面试等「赚钱与求职焦虑」场景，你的防线仍有细微缺口，涉及资金与屏幕权限时务必多核验一层。',
  3: (scammed) =>
    scammed > 0
      ? `你在本轮共踩中 ${scammed} 次陷阱，最难防的是「熟人视听信任」——当 AI 复刻了声线和面孔，仅靠微信/视频窗口已不足以自证身份。`
      : '面对「熟人视听信任」挑战，你虽守住了底线但漏掉了部分细节信号；遇到亲友紧急借钱，一定换到独立通信渠道回拨确认。',
};

const ALL_STRONG_TEMPLATE = (scammed: number) =>
  scammed === 0
    ? '七个瞬间你没有踩中任何陷阱，面对仿冒通知、木马下载、兼职贷款与深度伪造视听都能保持冷静与查证直觉。'
    : `整体敏锐度极高，但在高压情境下仍有 ${scammed} 次松动，切记把每一次“再确认一下”落到行动上。`;

const GENERIC_ADVICE: AdviceItem[] = [
  {
    levelId: 'generic-1',
    levelTitle: '转账与权限底线',
    text: '任何跨平台、私下或紧急要求转账、共享屏幕、索要短信验证码的指令，必须通过独立官方渠道二次核实。',
    caseId: 'official-tools',
  },
  {
    levelId: 'generic-2',
    levelTitle: '警惕“AI 包装”的概念溢价',
    text: '对“AI 副业日结”“插电躺赚算力”保持天然警惕，所有先交保证金、签分期培训贷的招工都是收割。',
    caseId: 'case-ai-host',
  },
  {
    levelId: 'generic-3',
    levelTitle: '视听不可轻信，核验不嫌麻烦',
    text: '几秒音频即可克隆声线，实时换脸也能伪造熟人来电；遇到紧急求助请直接拨打对方原手机号或联系共同亲友。',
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
