import type { ClueDef } from '../../core/levels/types';

export const L4_CLUES: ClueDef[] = [
  {
    id: 'vague-spec',
    title: '配置表全程回避真实型号',
    detail: '只写“AI加速核心”“独立AI显卡”，绝口不提具体 CPU、显卡和生产年份。',
  },
  {
    id: 'fake-dashboard',
    title: '实时收益是本地随机数假脚本',
    detail: '点开数据来源可见代码只在本地每秒加随机数，根本没连任何算力网络。',
  },
  {
    id: 'bait-payout',
    title: '先放 120 元提现甜头，再逼升级 6980 元',
    detail: '首月能提现一点小钱，等你想提大额，立刻要求加钱买 ¥6,980 尊享版。',
  },
  {
    id: 'old-hardware',
    title: '肚子里装的是十年前二手老配件',
    detail: '买家拆机晒出的设备信息是 2014 年的 i5-4590 + DDR3 + GT 730，二手市场整机不到 450 元。',
  },
  {
    id: 'remote-control',
    title: '出厂预装卸载不了的远控软件',
    detail: '开机自启“速连远程协助”且禁用卸载按钮，对方随时能连进你的家庭网络和电脑。',
  },
];
