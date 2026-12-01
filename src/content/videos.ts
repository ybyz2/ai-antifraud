/**
 * 关卡视频素材清单（唯一真源）。
 *
 * 所有视频放在 public/videos/ 下，文件名必须与 file 字段完全一致。
 * 放入文件后重新运行 npm run dev 或 npm run build 即自动生效；缺失时显示占位画面。
 * 详细的分辨率、时长与生成提示词见 docs/VIDEO_SPECS.md。
 */

export type VideoAspect = '9:16' | '16:9';

export interface VideoClipSpec {
  /** 关卡内引用的短 id */
  id: string;
  /** public/videos/ 下的文件名 */
  file: string;
  /** 海报帧文件名（同目录，可选放入） */
  poster: string;
  levelId: string;
  /** 播放时机，一句话 */
  moment: string;
  aspect: VideoAspect;
  width: number;
  height: number;
  fps: number;
  /** 秒 */
  duration: number;
  loop: boolean;
  /** 游戏内始终静音播放；台词由关卡现有 mp3 负责 */
  lipSyncTo?: string;
}

const PORTRAIT = { aspect: '9:16' as const, width: 1080, height: 1920 };
const LANDSCAPE = { aspect: '16:9' as const, width: 1920, height: 1080 };

function clip(spec: Omit<VideoClipSpec, 'poster'>): VideoClipSpec {
  return { ...spec, poster: spec.file.replace(/\.mp4$/, '.jpg') };
}

export const L4_CLIPS = {
  pitch: clip({
    id: 'pitch',
    file: 'l4-host-pitch-loop.mp4',
    levelId: 'l4-ai-host',
    moment: '进入直播间后的常态循环：主播拍着 RGB 小主机吆喝',
    ...PORTRAIT,
    fps: 30,
    duration: 12,
    loop: true,
  }),
  dodge: clip({
    id: 'dodge',
    file: 'l4-host-dodge.mp4',
    levelId: 'l4-ai-host',
    moment: '玩家弹幕追问 CPU 和显卡型号时：主播摆手打太极',
    ...PORTRAIT,
    fps: 30,
    duration: 6,
    loop: false,
  }),
  rush: clip({
    id: 'rush',
    file: 'l4-host-countdown.mp4',
    levelId: 'l4-ai-host',
    moment: '玩家发 666、关注或点赞满 50 时：主播倒数库存催单',
    ...PORTRAIT,
    fps: 30,
    duration: 7,
    loop: false,
  }),
  ban: clip({
    id: 'ban',
    file: 'l4-host-ban.mp4',
    levelId: 'l4-ai-host',
    moment: '玩家质疑骗局被禁言时：主播侧头示意场控，冷笑',
    ...PORTRAIT,
    fps: 30,
    duration: 5,
    loop: false,
  }),
} as const;

export const L5_CLIPS = {
  idle: clip({
    id: 'idle',
    file: 'l5-interviewer-idle.mp4',
    levelId: 'l5-fake-interview',
    moment: '面试官在听你说话或等待时的常态循环（几乎不眨眼）',
    ...LANDSCAPE,
    fps: 25,
    duration: 10,
    loop: true,
  }),
  q1: clip({
    id: 'q1',
    file: 'l5-interviewer-q1.mp4',
    levelId: 'l5-fake-interview',
    moment: '入会后开场白，请你自我介绍',
    ...LANDSCAPE,
    fps: 25,
    duration: 4.5,
    loop: false,
    lipSyncTo: 'media/l5-fake-interview/q1-intro.mp3',
  }),
  q2: clip({
    id: 'q2',
    file: 'l5-interviewer-q2.mp4',
    levelId: 'l5-fake-interview',
    moment: '自我介绍后：抛出日薪 600、当天入职',
    ...LANDSCAPE,
    fps: 25,
    duration: 5.5,
    loop: false,
    lipSyncTo: 'media/l5-fake-interview/q2-offer.mp3',
  }),
  q3: clip({
    id: 'q3',
    file: 'l5-interviewer-q3.mp4',
    levelId: 'l5-fake-interview',
    moment: '要求共享整个屏幕并安装检测插件',
    ...LANDSCAPE,
    fps: 25,
    duration: 4.5,
    loop: false,
    lipSyncTo: 'media/l5-fake-interview/q3-share.mp3',
  }),
  q4: clip({
    id: 'q4',
    file: 'l5-interviewer-q4.mp4',
    levelId: 'l5-fake-interview',
    moment: '要求打开手机银行念验证码',
    ...LANDSCAPE,
    fps: 25,
    duration: 5.5,
    loop: false,
    lipSyncTo: 'media/l5-fake-interview/q4-bank.mp3',
  }),
  glitch: clip({
    id: 'glitch',
    file: 'l5-interviewer-glitch.mp4',
    levelId: 'l5-fake-interview',
    moment: '玩家在会议聊天里请面试官挥手或侧身时：换脸边缘崩坏',
    ...LANDSCAPE,
    fps: 25,
    duration: 4,
    loop: false,
  }),
} as const;

export const L7_CLIPS = {
  normal: clip({
    id: 'normal',
    file: 'l7-dad-call-normal.mp4',
    levelId: 'l7-deepfake-call',
    moment: '接通微信视频后的常态循环：爸爸在昏暗走廊里说信号不好',
    ...PORTRAIT,
    fps: 30,
    duration: 8,
    loop: true,
  }),
  wave: clip({
    id: 'wave',
    file: 'l7-dad-wave-glitch.mp4',
    levelId: 'l7-deepfake-call',
    moment: '玩家请爸爸挥挥手时：手掠过脸，换脸边缘撕裂',
    ...PORTRAIT,
    fps: 30,
    duration: 5,
    loop: false,
  }),
  turn: clip({
    id: 'turn',
    file: 'l7-dad-turn-glitch.mp4',
    levelId: 'l7-deepfake-call',
    moment: '玩家请爸爸转头时：侧脸轮廓断裂、五官漂移',
    ...PORTRAIT,
    fps: 30,
    duration: 5,
    loop: false,
  }),
  drop: clip({
    id: 'drop',
    file: 'l7-dad-signal-drop.mp4',
    levelId: 'l7-deepfake-call',
    moment: '对方借口信号差挂断前：画面卡顿、马赛克、冻结黑屏',
    ...PORTRAIT,
    fps: 30,
    duration: 3,
    loop: false,
  }),
} as const;

export const VIDEO_CLIPS: VideoClipSpec[] = [
  ...Object.values(L4_CLIPS),
  ...Object.values(L5_CLIPS),
  ...Object.values(L7_CLIPS),
];

export function videoUrl(file: string): string {
  return `./videos/${file}`;
}
