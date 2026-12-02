import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './app/App';

// 异步加载中文字体切片（unicode-range 按需下载），避免首屏 CSS 被 200KB+ 字体声明阻塞
void import('./styles/fonts-cjk');

// 小巧思：打开 F12 的人，本来就有破局的潜质
console.log(
  '%c AI 幻局 %c 打开开发者工具，是看穿假页面的第一步。输入 huanju.help() 看看，第二幕和第四幕里它真的有用。',
  'background:#ff5233;color:#0a0a0b;font-weight:700;padding:3px 6px;border-radius:3px',
  'color:#a8a39a;padding:3px 6px'
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
