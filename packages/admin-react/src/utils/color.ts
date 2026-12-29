/**
 * 生成基于字符串的固定随机色（HSL模式，保证饱和度和明度适中）
 *
 * 浅底色（l=85）：只能配深色墨（最差色相对深色墨仍 ≥11:1），配白字不可读。
 * @param str
 */
export const getRandomColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 50%, 85%)`;
};

/**
 * 根据首字母生成固定随机色（头像实底色，前景固定近白）
 *
 * 明度取 28% 是量出来的：本函数的产物一律配 antd/EP 头像的白字，而 hsl 同饱和度下
 * 45% 明度是"两种墨都不合格"的死区（360 个色相里最差 white 2.03 / dark 2.01）；
 * 28% + s60 保证任意色相下白字 ≥4.86:1（判据与换算见 docs/design-language.md §2.1）。
 * @param char
 */
export const getCharColor = (char: string) => {
  let hash = 0;
  for (let i = 0; i < char.length; i++) {
    hash = char.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  const saturation = 60;
  const lightness = 28;
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

/**
 * Telegram 风格默认头像渐变色（7 色阶，亮色档已压深半档以保证白字清晰可读）
 */
export const TELEGRAM_AVATAR_GRADIENTS = [
  'linear-gradient(180deg, #f37f78 0%, #d4525a 100%)', // Red / Coral
  'linear-gradient(180deg, #ffa74d 0%, #e5722b 100%)', // Orange
  'linear-gradient(180deg, #8b85f7 0%, #5c52e5 100%)', // Violet
  'linear-gradient(180deg, #6ccf5b 0%, #34a849 100%)', // Green
  'linear-gradient(180deg, #33c9d4 0%, #1b9aa6 100%)', // Cyan
  'linear-gradient(180deg, #52b2f5 0%, #2181d6 100%)', // Blue
  'linear-gradient(180deg, #d77be8 0%, #b545cf 100%)', // Pink
] as const;

export const TELEGRAM_AVATAR_TEXT_SHADOW = '0 1px 2px rgba(0, 0, 0, 0.18)';

/**
 * 根据用户 ID 生成 Telegram 风格渐变头像背景（按 Math.abs(id) % 7 稳定分配，无 ID 时按 fallback 字符串哈希兜底）
 */
export function getTelegramAvatarBackground(
  id?: number | string | null,
  fallback?: string,
): string {
  const numId = id !== undefined && id !== null && id !== '' ? Number(id) : Number.NaN;
  let index = 0;
  if (Number.isFinite(numId)) {
    index = Math.abs(Math.trunc(numId)) % TELEGRAM_AVATAR_GRADIENTS.length;
  } else if (fallback) {
    let hash = 0;
    for (let i = 0; i < fallback.length; i++) {
      hash = fallback.charCodeAt(i) + ((hash << 5) - hash);
    }
    index = Math.abs(hash) % TELEGRAM_AVATAR_GRADIENTS.length;
  }
  return TELEGRAM_AVATAR_GRADIENTS[index]!;
}

/**
 * 统一用户展示名优先级：realname > nickname > username
 */
export function getUserDisplayName(user?: {
  nickname?: string | null;
  realname?: string | null;
  username?: string | null;
} | null): string {
  return (user?.realname || user?.nickname || user?.username || '').trim();
}

/**
 * 统一默认头像首字符（与展示名同源，安全截取中文/Emoji 首字）
 */
export function getUserAvatarInitial(user?: {
  nickname?: string | null;
  realname?: string | null;
  username?: string | null;
} | null): string {
  const name = getUserDisplayName(user);
  return name ? (Array.from(name)[0]?.toUpperCase() ?? '?') : '?';
}

// 辅助函数：将十六进制颜色转换为 RGB
export function hexToRgb(hex: string): [number, number, number] {
  const bigint = parseInt(hex.slice(1), 16);
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
}

// 辅助函数：将 RGB 转换为十六进制颜色
export function rgbToHex(r: number, g: number, b: number): string {
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/** 解析 `#rgb`/`#rrggbb`/`hsl(h s% l%)`/`hsl(h, s%, l%)` 为 [r,g,b]（0-255）；无法识别返回 null */
export function parseColor(c: string): [number, number, number] | null {
  const s = c.trim();
  if (s.startsWith('#')) {
    const hex = s.slice(1);
    const full = hex.length === 3 ? hex.split('').map((x) => x + x).join('') : hex.slice(0, 6);
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
    return hexToRgb(`#${full}`);
  }
  const hsl = s.match(/^hsla?\(([^)]+)\)$/i);
  if (hsl) {
    const parts = hsl[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const h = parseFloat(parts[0]) / 360;
    const sl = parseFloat(parts[1]) / 100;
    const l = parseFloat(parts[2]) / 100;
    if ([h, sl, l].some((n) => Number.isNaN(n))) return null;
    const f = (n: number) => {
      const k = (n + h * 12) % 12;
      return l - sl * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
    return [f(0) * 255, f(8) * 255, f(4) * 255].map((v) => Math.round(v)) as [number, number, number];
  }
  return null;
}

/**
 * 与 CSS `color-mix(in srgb, base pct%, other)` 同口径的 JS 版本。
 * 存在的理由：antd 的 token 值（colorLink、Menu.itemSelectedColor 等）会被 antd 再做
 * 一次色彩运算，不能填 `var(--gowind-*)`，所以「语义色作文字」的降档/升档要在 TS 里算一遍；
 * 比例与 vue-element 端 `styles/vendors/_element-plus.scss` §3 完全一致，改动须同步两处。
 */
export function mixColor(base: string, other: string, pct: number): string {
  const b = parseColor(base);
  const o = parseColor(other);
  if (!b || !o) return base;
  const p = Math.max(0, Math.min(1, pct));
  return rgbToHex(...(b.map((v, i) => Math.round(p * v + (1 - p) * o[i])) as [number, number, number]));
}
