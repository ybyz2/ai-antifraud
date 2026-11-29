import type { ClueDef } from '../../core/levels/types';

export const L7_CLUES: ClueDef[] = [
  {
    id: 'face-glitch',
    title: '挥手/侧脸时脸部边缘明显穿帮',
    detail:
      '要求做挥手或侧脸动作时，对方脸部边缘出现明显扭曲撕裂、RGB色差与卡顿（AI 实时换脸遇到遮挡或大角度转动容易穿帮）。',
  },
  {
    id: 'short-call',
    title: '视频仅持续 12 秒便仓促中断',
    detail:
      '视频通话仅持续 12 秒便以“信号不好”仓促中断，随后拒绝再次接听语音，刻意缩短露脸时长避免穿帮。',
  },
  {
    id: 'transfer-stranger',
    title: '要求向陌生个人账户转账 5,000 元',
    detail:
      '要求将 5,000 元押金直接转入陌生个人账户（“医院主任私人账户 · 李建国”）而非医院正规对公缴费通道。',
  },
  {
    id: 'secrecy',
    title: '反复强调“先别告诉你妈”阻挠核实',
    detail:
      '反复强调“先别告诉你妈，怕她着急”，企图制造信息孤岛、切断家人之间的交叉核实。',
  },
  {
    id: 'unusual-channel',
    title: '拒接语音仅文字催款且理由前后矛盾',
    detail:
      '紧接着拒绝语音通话，仅通过文字催款，且声称“开会不方便接听”与“医院急病住院”前后矛盾。',
  },
];
