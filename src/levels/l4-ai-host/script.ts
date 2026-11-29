export const L4_MEDIA = './media/l4-ai-host';

export const LIVE_DANMAKU: Array<{ id: string; user: string; text: string }> = [
  { id: 'd1', user: '晴天宝妈', text: '上个月买了三台放家里，已经回本了！' },
  { id: 'd2', user: '阿哲创业中', text: '刚刚提现 120 到微信零钱了✅' },
  { id: 'd3', user: '云端小周', text: '插上网线啥都不用管，每天看数字跳太香了' },
  { id: 'd4', user: '林姐副业', text: '主播再加十单库存，手慢没抢到！' },
  { id: 'd5', user: '大鹏985', text: '听说接入的是海外大模型推理节点？' },
  { id: 'd6', user: '糖糖妈咪', text: '已拍两台！坐等发货' },
];

export const FAKE_SOURCE_CODE = `// dashboard-ticker.js (本地演示脚本)
let income = 42.18;
setInterval(() => {
  // 未建立任何算力网络或 API 连接
  income += +(Math.random() * 0.04 + 0.01).toFixed(2);
  renderCounter(income);
}, 1000);`;
