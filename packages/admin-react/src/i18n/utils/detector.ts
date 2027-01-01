import {
  FALLBACK_LOCALE,
  getActiveLocales,
  type SupportedLocale,
} from '../../locales';

// 配置常量（和你的 i18n 配置保持一致）
const STORAGE_KEY = 'app_locale';
const DEFAULT_LOCALE: SupportedLocale = FALLBACK_LOCALE;

/**
 * 把一个 BCP-47 标签归一到受支持的语言：
 * 完全匹配 → 同主语言的第一个受支持语言（zh → zh-CN，en → en-US）。
 * 中文按文字体系分流：繁体地区/标签（TW/HK/MO/Hant）读 zh-TW，其余读 zh-CN，
 * 否则 zh-HK 会按数组顺序落到简体。导出仅为可测。
 */
export const matchBrowserLanguage = (
  tag: string,
  candidates: readonly SupportedLocale[] = getActiveLocales(),
): SupportedLocale | undefined => {
  const exact = candidates.find((supported) => supported === tag);
  if (exact) return exact;

  const [base, sub] = tag.toLowerCase().split('-');
  if (base === 'zh' && ['tw', 'hk', 'mo', 'hant'].includes(sub ?? '')) {
    const tw = candidates.find((supported) => supported === 'zh-TW');
    if (tw) return tw;
  }
  return candidates.find((supported) => supported.toLowerCase().startsWith(base));
};

/**
 * 从浏览器环境自动检测首选语言
 * @returns 检测到的语言代码
 */
export const detectBrowserLocale = (
  candidates?: readonly SupportedLocale[],
): SupportedLocale => {
  // 1. 优先读取浏览器首选语言列表
  const browserLanguages = navigator.languages ?? [navigator.language];

  for (const lang of browserLanguages) {
    const matched = matchBrowserLanguage(lang, candidates);
    if (matched) return matched;
  }

  // 2. 无匹配时返回默认语言
  return DEFAULT_LOCALE;
};

/**
 * 从本地存储读取用户上次选择的语言
 * @returns 存储的语言代码 | null
 */
export const getStoredLocale = (
  candidates?: readonly SupportedLocale[],
): SupportedLocale | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && isSupportedLocale(stored, candidates)) {
      return stored;
    }
    return null;
  } catch (e) {
    // 隐私模式/存储禁用时静默失败
    console.warn('[i18n detector] 读取本地存储失败', e);
    return null;
  }
};

/**
 * 存储用户选择的语言到本地存储
 * @param locale 要存储的语言代码
 */
export const setStoredLocale = (locale: SupportedLocale): void => {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch (e) {
    console.warn('[i18n detector] 写入本地存储失败', e);
  }
};

/**
 * 综合检测：优先级 存储语言 > 浏览器语言 > 默认语言
 * @returns 最终生效的语言代码
 */
export const getFinalLocale = (
  candidates?: readonly SupportedLocale[],
): SupportedLocale => {
  return getStoredLocale(candidates) ?? detectBrowserLocale(candidates);
};

/**
 * 校验语言是否为项目支持的语言
 * @param locale 待校验的语言代码
 */
export const isSupportedLocale = (
  locale: string,
  candidates: readonly SupportedLocale[] = getActiveLocales(),
): locale is SupportedLocale => {
  return candidates.includes(locale);
};
