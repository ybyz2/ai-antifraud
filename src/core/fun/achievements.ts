/**
 * 成就与暗印（收藏品）定义。纯数据，无副作用，方便测试。
 * 文案中避免使用直角引号与间隔号，保持与关卡文案一致的标点规范。
 */

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'secret';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  /** 未解锁时显示的提示；secret 成就未解锁时标题也会被隐藏 */
  hint: string;
  tier: AchievementTier;
}

export interface SealDef {
  id: string;
  levelId: string;
  order: number;
  title: string;
  /** 找到后显示的反诈知识点 */
  lesson: string;
  /** 未找到时的模糊提示 */
  hint: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-step', title: '初入幻局', desc: '进入第一幕。', hint: '按下开始。', tier: 'bronze' },
  { id: 'first-sharp', title: '第一次识破', desc: '在任意一幕拿到识破结局。', hint: '揪出一个骗子。', tier: 'bronze' },
  { id: 'paid-tuition', title: '交过学费', desc: '在某一幕中招。没关系，游戏里交的学费最便宜。', hint: '有时候，失败也是一种收获。', tier: 'bronze' },
  { id: 'replay', title: '再来一次', desc: '重演任意一幕。', hint: '换个选择试试。', tier: 'bronze' },
  { id: 'eagle-eye', title: '明察秋毫', desc: '在一幕中找全所有破绽。', hint: '把每个疑点都查一遍。', tier: 'silver' },
  { id: 'speedrun', title: '眼疾手快', desc: '60 秒内识破一幕。', hint: '快，但要准。', tier: 'silver' },
  { id: 'all-clear', title: '七幕通关', desc: '完成全部七幕。', hint: '走到最后。', tier: 'silver' },
  { id: 'all-sharp', title: '七战全胜', desc: '七幕全部拿到识破结局。', hint: '一次都不能被骗。', tier: 'gold' },
  { id: 'grade-s', title: '洞若观火', desc: '最终评级达到 S。', hint: '追求极致。', tier: 'gold' },
  { id: 'seal-3', title: '暗印初现', desc: '找到 3 枚暗印。', hint: '每一幕都藏着一枚暗印。', tier: 'silver' },
  { id: 'seal-all', title: '暗印收藏家', desc: '集齐全部 7 枚暗印，解锁隐藏结语。', hint: '七幕，七枚。', tier: 'gold' },
  { id: 'archivist', title: '档案管理员', desc: '翻阅全部 16 份真实档案。', hint: '读完档案馆。', tier: 'silver' },
  { id: 'loupe', title: '透视眼', desc: '在首页按住光学透视镜。', hint: '首页那块展台，按住试试。', tier: 'bronze' },
  { id: 'wordmark', title: '粒子风暴', desc: '连续点击首页标题。', hint: '标题好像能被点散。', tier: 'secret' },
  { id: 'konami', title: '作弊码？', desc: '输入了上上下下左右左右 BA，开启 X 光模式。骗子可不会给你作弊码。', hint: '一段经典的按键序列。', tier: 'secret' },
  { id: 'console', title: '开发者之眼', desc: '在控制台里调用了 huanju.inspect()。', hint: 'F12 打开控制台看看。', tier: 'secret' },
  { id: 'tab-lure', title: '被标签页钓到', desc: '切走再回来，看见了标签页上的假缴费通知。', hint: '离开一下这个页面再回来。', tier: 'secret' },
  { id: 'night-owl', title: '深夜清醒', desc: '在凌晨 0 点到 5 点之间游玩。骗子最爱这个时段。', hint: '夜深人静的时候。', tier: 'secret' },
  { id: 'pat', title: '拍一拍', desc: '双击聊天头像拍了拍对方。', hint: '对头像做点什么。', tier: 'secret' },
  { id: 'hotline', title: '记住 96110', desc: '在键盘或拨号盘上输入了 96110 反诈预警专线。', hint: '一个五位数号码。', tier: 'secret' },
  { id: 'police', title: '有事找 110', desc: '在首页敲下 110。', hint: '三个数字。', tier: 'secret' },
  { id: 'clicker', title: '手指不累吗', desc: '对同一个小东西连点 10 次。', hint: '执着一点。', tier: 'secret' },
  { id: 'start-menu', title: '开始菜单', desc: '在模拟桌面打开了开始菜单。', hint: '桌面左下角。', tier: 'bronze' },
  { id: 'notepad', title: '反诈备忘录', desc: '在模拟桌面里读到了那份备忘录。', hint: '开始菜单里有个记事本。', tier: 'bronze' },
  { id: 'recycle', title: '翻垃圾桶', desc: '打开了回收站。', hint: '桌面上被遗忘的角落。', tier: 'secret' },
  { id: 'sos', title: '紧急呼救', desc: '连按手机电源键 5 次。', hint: '手机侧边的按键。', tier: 'secret' },
  { id: 'hearts', title: '点赞狂魔', desc: '在直播间连点出 50 颗爱心。', hint: '直播间的屏幕能点。', tier: 'secret' },
  { id: 'mom', title: '给妈妈回个消息', desc: '在第六幕里回复了妈妈。', hint: '聊天列表里还有别人。', tier: 'secret' },
];

export const SEALS: SealDef[] = [
  {
    id: 'seal-l1',
    levelId: 'l1-class-group',
    order: 1,
    title: '错字公章',
    lesson: '通知上的公章写着江城大字教务处。伪造文件常有错字、字体与排版异常，官方缴费也不会用个人收款码。',
    hint: '仔细看看那份红头通知的落款。',
  },
  {
    id: 'seal-l2',
    levelId: 'l2-fake-site',
    order: 2,
    title: '盗版鲸鱼',
    lesson: '仿冒站能把 Logo 抄得几乎一样，但域名抄不走。认准官网域名，比认 Logo 靠谱。',
    hint: '仿冒官网的 Logo 好像有点不对劲，多点几下。',
  },
  {
    id: 'seal-l3',
    levelId: 'l3-parttime',
    order: 3,
    title: '评论区的真话',
    lesson: '引流帖的热评常是托，真正的提醒往往被折叠在后面。展开评论，多看一眼。',
    hint: '那条笔记的评论好像没显示全。',
  },
  {
    id: 'seal-l4',
    levelId: 'l4-ai-host',
    order: 4,
    title: '拆机真相',
    lesson: '所谓算力主机，里面是 2013 年的旧办公 CPU 加 4GB 内存。没有型号的参数，就是最大的破绽。',
    hint: '商品主图多戳几下，像拆机一样。',
  },
  {
    id: 'seal-l5',
    levelId: 'l5-fake-interview',
    order: 5,
    title: '第三位参会者',
    lesson: '会议里多了一个录屏机器人。共享屏幕、念验证码的每一秒，都可能被录下来。',
    hint: '会议显示成员 2 人，真的只有两个吗？',
  },
  {
    id: 'seal-l6',
    levelId: 'l6-voice-clone',
    order: 6,
    title: '朋友圈不在场证明',
    lesson: '真陈宇 21:38 刚在图书馆发过朋友圈。动钱之前，翻翻对方最近的动态，也是一种核实。',
    hint: '微信底部的发现页还没逛过。',
  },
  {
    id: 'seal-l7',
    levelId: 'l7-deepfake-call',
    order: 7,
    title: '96110',
    lesson: '96110 是全国反诈预警劝阻专线。接到它别挂，它是来救你的。',
    hint: '打电话时调出拨号键盘，输入一个五位数。',
  },
];

export function getAchievement(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

export function getSeal(id: string): SealDef | undefined {
  return SEALS.find((s) => s.id === id);
}

export function getSealForLevel(levelId: string): SealDef | undefined {
  return SEALS.find((s) => s.levelId === levelId);
}
