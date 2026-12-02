/**
 * 仿真界面用到的内联 SVG 图标：Windows 11 系统图标、常见应用图标与 Segoe Fluent 风格字形。
 * 全部手绘，不引用任何外部资源；带渐变的图标均使用 useId() 隔离渐变 ID，避免多实例同屏冲突。
 */
import { useId, type SVGProps } from 'react';

type P = { size?: number } & Omit<SVGProps<SVGSVGElement>, 'width' | 'height'>;

const base = (size: number, props: Omit<P, 'size'>) => ({
  width: size,
  height: size,
  'aria-hidden': true as const,
  focusable: false as const,
  ...props,
});

/** Windows 11 开始按钮徽标 */
export function WinLogo({ size = 24, ...p }: P) {
  const gradId = useId();
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4cc2ff" />
          <stop offset="1" stopColor="#0078d4" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="9.6" height="9.6" rx="1" fill={`url(#${gradId})`} />
      <rect x="12.4" y="2" width="9.6" height="9.6" rx="1" fill={`url(#${gradId})`} />
      <rect x="2" y="12.4" width="9.6" height="9.6" rx="1" fill={`url(#${gradId})`} />
      <rect x="12.4" y="12.4" width="9.6" height="9.6" rx="1" fill={`url(#${gradId})`} />
    </svg>
  );
}

/** 任务栏搜索放大镜（Fluent 线性） */
export function FluentSearch({ size = 16, ...p }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" {...base(size, p)}>
      <circle cx="9.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6.3 9.7 2 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** 任务视图 */
export function TaskViewIcon({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <rect x="3" y="5" width="11" height="14" rx="2" fill="#2b2b2b" />
      <rect x="10" y="3" width="11" height="14" rx="2" fill="#fff" stroke="#2b2b2b" strokeWidth="1.3" />
    </svg>
  );
}

/** 文件资源管理器：黄色文件夹 */
export function ExplorerIcon({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <path d="M2.5 6.2c0-1 .8-1.7 1.7-1.7h5l2 2h8.6c1 0 1.7.8 1.7 1.7v1.3H2.5Z" fill="#e8a317" />
      <path d="M2.5 8.8h19v9.5c0 1-.8 1.7-1.7 1.7H4.2c-1 0-1.7-.8-1.7-1.7Z" fill="#ffc83d" />
      <rect x="2.5" y="13.4" width="19" height="2.2" fill="#1e88e5" opacity=".9" />
    </svg>
  );
}

/** 新版 Edge 图标（简化波浪） */
export function EdgeIcon({ size = 24, ...p }: P) {
  const uid = useId();
  const g1 = `${uid}-1`;
  const g2 = `${uid}-2`;
  const g3 = `${uid}-3`;
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <defs>
        <linearGradient id={g1} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#0c59a4" />
          <stop offset="1" stopColor="#114a8b" />
        </linearGradient>
        <linearGradient id={g2} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#35c1f1" />
          <stop offset=".6" stopColor="#1b9de2" />
          <stop offset="1" stopColor="#0078d4" />
        </linearGradient>
        <linearGradient id={g3} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ee08f" />
          <stop offset="1" stopColor="#36c752" />
        </linearGradient>
      </defs>
      <path d="M21.4 16.7c-.3.2-.7.3-1 .4-1.1.4-2.2.6-3.3.6-4.4 0-8.2-3-8.2-6.9 0-1.1.6-2.1 1.6-2.6-4 .2-5.1 4.4-5.1 6.8 0 6.9 6.4 7.6 7.7 7.6.7 0 1.8-.2 2.5-.4 3-.9 5.5-3 6.9-5.6l-.1.1Z" fill={`url(#${g1})`} />
      <path d="M9.9 20.6c-.8-.5-1.5-1.1-2-1.9-2.4-3.3-1.7-8 1.6-10.4.4-.3.7-.4.9-.6.3-.1.7-.3 1.2-.3 1.6 0 3.1.7 4.1 2 .5.7.8 1.4.9 2.2 0-.1 2.8-9.2-9.2-9.2-5 0-9.2 4.8-9.2 9 0 2.7.6 4.8 1.9 6.6 2.1 3.1 5.6 5 9.4 5 .9 0 1.8-.1 2.6-.4-1.6.4-1.4-.4-2.2-2Z" fill={`url(#${g2})`} />
      <path d="M14.2 13.9c-.1.1-.4.3-.4.6 0 .3.2.6.6.9 1.7 1.2 4.9 1 5 1 1.3 0 2.5-.4 3.6-1 1.1-.6 1-2.2 1-3.5C24 5.4 18.7 2 12 2 5.7 2 3.8 6.5 3.4 8.1c1.9-2.6 5.1-3.6 8-3.6 4.3 0 8.1 2.6 8.1 6.1 0 .9-.3 1.6-.9 2.1-1.1.9-3.4 1.6-4.4 1.2Z" fill={`url(#${g3})`} opacity=".85" />
    </svg>
  );
}

/** 微信 */
export function WeChatIcon({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <rect width="24" height="24" rx="5.5" fill="#07c160" />
      <path d="M9.6 5.3c-3.3 0-6 2.2-6 5 0 1.6.9 3 2.3 3.9l-.6 1.7 2.1-1.1c.7.2 1.4.3 2.2.3h.4a4.6 4.6 0 0 1-.2-1.3c0-2.8 2.7-5 6-5h.3c-.6-2-3-3.5-6.5-3.5Z" fill="#fff" />
      <circle cx="7.6" cy="9.3" r=".8" fill="#07c160" />
      <circle cx="11.6" cy="9.3" r=".8" fill="#07c160" />
      <path d="M15.8 9.9c-2.8 0-5 1.9-5 4.2s2.2 4.2 5 4.2c.6 0 1.2-.1 1.8-.3l1.7.9-.5-1.4c1.2-.8 2-2 2-3.4 0-2.3-2.2-4.2-5-4.2Z" fill="#fff" />
      <circle cx="14.2" cy="13.3" r=".7" fill="#07c160" />
      <circle cx="17.4" cy="13.3" r=".7" fill="#07c160" />
    </svg>
  );
}

/** 腾讯会议风格图标 */
export function MeetingIcon({ size = 24, ...p }: P) {
  const gradId = useId();
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a8bff" />
          <stop offset="1" stopColor="#0052d9" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="5.5" fill={`url(#${gradId})`} />
      <path d="M6.2 15.8 10 8.2c.4-.8 1.6-.8 2 0l1.2 2.4" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M11.6 15.8 14.4 10c.4-.8 1.6-.8 2 0l2.4 5.8" stroke="#7fe3ff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

/** QQ 邮箱风格图标 */
export function QQMailIcon({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <rect width="24" height="24" rx="5.5" fill="#fff" />
      <rect x="3" y="6" width="18" height="12.5" rx="2.2" fill="#1e88ff" />
      <path d="M3.6 7.2 12 13.3l8.4-6.1" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
      <path d="M3.6 17.6 9.4 11.6M20.4 17.6l-5.8-6" stroke="#9fd0ff" strokeWidth="1.2" />
      <circle cx="18.6" cy="6.4" r="2.6" fill="#ffc300" stroke="#fff" strokeWidth="1" />
    </svg>
  );
}

/** 记事本 */
export function NotepadIcon({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <rect x="4" y="3" width="16" height="18.5" rx="2" fill="#fff" stroke="#9db4c8" />
      <rect x="4" y="3" width="16" height="4" rx="2" fill="#3c99dc" />
      <path d="M7 10.5h10M7 13.5h10M7 16.5h6" stroke="#9db4c8" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/** 回收站（Win11 半透明桶） */
export function RecycleIcon({ size = 24, full = false, ...p }: P & { full?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <path d="M5 6.5h14l-1.3 13.3c-.1 1-.9 1.7-1.9 1.7H8.2c-1 0-1.8-.7-1.9-1.7Z" fill="#d9eaf7" stroke="#8fb3cf" strokeWidth=".8" />
      {full && <path d="M7 6.2c1.4-2.6 3.6-3.4 5.2-2.2 1.5-1.4 4.2-.6 4.8 2.2Z" fill="#f5f5f5" stroke="#b9c7d3" strokeWidth=".6" />}
      <path d="M4.2 5.8h15.6" stroke="#6f97b5" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M9.5 9.5v8.5M12 9.5v8.5M14.5 9.5v8.5" stroke="#9fbfd8" strokeWidth=".9" />
    </svg>
  );
}

/** 此电脑 */
export function ThisPcIcon({ size = 24, ...p }: P) {
  const gradId = useId();
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5ec4ff" />
          <stop offset="1" stopColor="#1170cf" />
        </linearGradient>
      </defs>
      <rect x="2.5" y="4" width="19" height="12.5" rx="1.6" fill="#1f3b57" />
      <rect x="3.6" y="5.1" width="16.8" height="10.3" rx=".8" fill={`url(#${gradId})`} />
      <path d="M9 19.5h6M12 16.5v3" stroke="#6b7b8c" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** 日历 */
export function CalendarIcon({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <rect x="3" y="4.5" width="18" height="16.5" rx="2.4" fill="#fff" stroke="#9db4c8" strokeWidth=".9" />
      <path d="M3 6.9A2.4 2.4 0 0 1 5.4 4.5h13.2A2.4 2.4 0 0 1 21 6.9v2.3H3Z" fill="#0078d4" />
      <path d="M7.5 2.8v3M16.5 2.8v3" stroke="#005a9e" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="6.2" y="11.6" width="2.8" height="2.4" rx=".5" fill="#9db4c8" />
      <rect x="10.6" y="11.6" width="2.8" height="2.4" rx=".5" fill="#0078d4" />
      <rect x="15" y="11.6" width="2.8" height="2.4" rx=".5" fill="#9db4c8" />
      <rect x="6.2" y="15.4" width="2.8" height="2.4" rx=".5" fill="#9db4c8" />
      <rect x="10.6" y="15.4" width="2.8" height="2.4" rx=".5" fill="#9db4c8" />
    </svg>
  );
}

/** 设置齿轮 */
export function SettingsIcon({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <circle cx="12" cy="12" r="8.5" fill="#5f6b78" />
      <circle cx="12" cy="12" r="5.2" fill="#9aa7b4" />
      <circle cx="12" cy="12" r="2.6" fill="#e8edf2" />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x="11" y="1.8" width="2" height="3.4" rx=".6" fill="#5f6b78" transform={`rotate(${i * 45} 12 12)`} />
      ))}
    </svg>
  );
}

/** 计算器 */
export function CalcIcon({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <rect x="4" y="2.5" width="16" height="19" rx="2.4" fill="#2b2b2b" />
      <rect x="6" y="4.5" width="12" height="4" rx="1" fill="#5c5c5c" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={6 + c * 4.2} y={10.4 + r * 3.6} width="3.4" height="2.8" rx=".7" fill={c === 2 && r === 2 ? '#4cc2ff' : '#787878'} />)
      )}
    </svg>
  );
}

/** Microsoft Store */
export function StoreIcon({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <path d="M4 7.5h16l-.8 12.3c-.1 1-.9 1.7-1.9 1.7H6.7c-1 0-1.8-.7-1.9-1.7Z" fill="#0f6cbd" />
      <path d="M8.5 7.5V6a3.5 3.5 0 0 1 7 0v1.5" stroke="#0f6cbd" strokeWidth="1.6" fill="none" />
      <rect x="8.2" y="10.6" width="3.4" height="3.4" fill="#f25022" />
      <rect x="12.4" y="10.6" width="3.4" height="3.4" fill="#7fba00" />
      <rect x="8.2" y="14.8" width="3.4" height="3.4" fill="#00a4ef" />
      <rect x="12.4" y="14.8" width="3.4" height="3.4" fill="#ffb900" />
    </svg>
  );
}

/** 安装包（.msi / .exe）文件图标 */
export function InstallerFileIcon({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <path d="M5 2.5h9.5L19 7v13.3c0 .7-.6 1.2-1.2 1.2H5.2c-.7 0-1.2-.5-1.2-1.2V3.7c0-.7.5-1.2 1.2-1.2Z" fill="#fff" stroke="#a7b6c4" strokeWidth=".8" />
      <path d="M14.5 2.5V7H19" fill="#e6edf3" stroke="#a7b6c4" strokeWidth=".8" />
      <rect x="6.5" y="11" width="11" height="7.5" rx="1" fill="#3a8ee6" />
      <path d="M12 12.4v3.7m0 0-1.6-1.5M12 16.1l1.6-1.5" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** UAC 盾牌（蓝黄四色） */
export function UacShield({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <path d="M12 2 4 5v6.4c0 5 3.4 9.3 8 10.6 4.6-1.3 8-5.6 8-10.6V5Z" fill="#ffb900" />
      <path d="M12 2v10H4V5Z" fill="#0078d4" />
      <path d="M12 12h8c0 5-3.4 9.3-8 10.6Z" fill="#0078d4" />
    </svg>
  );
}

/* ── Segoe Fluent 风格窗口控制字形 ───────────────────── */

export function GlyphMinimize({ size = 10, ...p }: P) {
  return (
    <svg viewBox="0 0 10 10" {...base(size, p)}>
      <path d="M0 5h10" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function GlyphMaximize({ size = 10, ...p }: P) {
  return (
    <svg viewBox="0 0 10 10" fill="none" {...base(size, p)}>
      <rect x=".5" y=".5" width="9" height="9" rx="1.2" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function GlyphClose({ size = 10, ...p }: P) {
  return (
    <svg viewBox="0 0 10 10" {...base(size, p)}>
      <path d="M.6.6l8.8 8.8M9.4.6.6 9.4" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function GlyphChevronUp({ size = 12, ...p }: P) {
  return (
    <svg viewBox="0 0 12 12" fill="none" {...base(size, p)}>
      <path d="M2.5 7.5 6 4l3.5 3.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GlyphWifi({ size = 16, ...p }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" {...base(size, p)}>
      <path d="M1.5 6.2a9.5 9.5 0 0 1 13 0M3.7 8.6a6.4 6.4 0 0 1 8.6 0M5.9 11a3.2 3.2 0 0 1 4.2 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="8" cy="13" r="1" fill="currentColor" />
    </svg>
  );
}

export function GlyphVolume({ size = 16, muted = false, ...p }: P & { muted?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" {...base(size, p)}>
      <path d="M2 6h2.4L8 3v10L4.4 10H2Z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
      {muted ? (
        <path d="m10.5 6 3.5 4m0-4-3.5 4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      ) : (
        <path d="M10.3 5.8a3 3 0 0 1 0 4.4M12.2 4a5.6 5.6 0 0 1 0 8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function GlyphBattery({ size = 16, level = 0.64, ...p }: P & { level?: number }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" {...base(size, p)}>
      <rect x="1" y="4.5" width="12.5" height="7" rx="1.6" stroke="currentColor" strokeWidth="1" />
      <rect x="2.4" y="5.9" width={9.7 * level} height="4.2" rx=".6" fill="currentColor" />
      <path d="M14.6 6.6v2.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function GlyphBell({ size = 16, ...p }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" {...base(size, p)}>
      <path d="M4 10.5V7a4 4 0 0 1 8 0v3.5l1.2 1.5H2.8Z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M6.6 13.6a1.5 1.5 0 0 0 2.8 0" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

/** 天气小组件：多云 */
export function WeatherCloudy({ size = 24, ...p }: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(size, p)}>
      <circle cx="9" cy="9" r="4" fill="#ffc83d" />
      <path d="M8 19h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.3A2.9 2.9 0 0 0 8 19Z" fill="#e6eef6" stroke="#b5c4d2" strokeWidth=".6" />
    </svg>
  );
}
