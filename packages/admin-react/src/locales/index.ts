import type { ResourceLanguage } from 'i18next';
import enUS from './en-US';
import zhCN from './zh-CN';

/**
 * 包支持的全部 UI 语言。数组顺序即语言菜单的展示顺序，首项为回退语言。
 * 它是唯一的真相源：偏好设置里的语言类型、语言菜单、i18n 的 supportedLngs、
 * antd / ProComponents 的 locale 映射都从它派生。宿主要加语言，在自己的
 * locales 下加目录，并经 initI18n({ resources, supportedLngs }) 注入即可。
 */
export const supportedLocales = [
  'zh-CN',
  'en-US',
  'zh-TW',
  'ja-JP',
  'ko-KR',
  'es-ES',
  'fr-FR',
  'ar-SA',
  'de-DE',
  'pt-BR',
  'ru-RU',
  'vi-VN',
  'th-TH',
  'id-ID',
] as const;

export type BuiltinLocale = (typeof supportedLocales)[number];

/**
 * 支持的 UI 语言类型：内置 14 语保留自动补全，同时允许宿主传入任意 BCP-47 字符串。
 */
export type SupportedLocale = BuiltinLocale | (string & {});

/**
 * 宿主可选注入的语言项元数据。
 */
export interface LocaleOption {
  value: SupportedLocale;
  /** 语言菜单展示名（建议母语名，如 'Deutsch' / 'Português'） */
  label?: string;
  /** 可选国旗/表情 */
  flag?: string;
  /** 文本书写方向，默认为 'ltr'；阿拉伯语等可传 'rtl' */
  dir?: 'ltr' | 'rtl';
  /** 可选 antd 语言包（覆盖或补充内置映射） */
  antdLocale?: any;
  /** 可选 ProComponents Intl 语言包（覆盖或补充内置映射） */
  proIntl?: any;
}

export const FALLBACK_LOCALE: BuiltinLocale = 'zh-CN';

let configuredLocales: readonly LocaleOption[] | null = null;

/**
 * 注册宿主自定义的语言列表（可选）。未调用时包内组件默认使用 14 语内置列表。
 */
export const configureLocales = (locales?: readonly LocaleOption[] | null): void => {
  configuredLocales = locales && locales.length > 0 ? [...locales] : null;
};

/**
 * 获取当前生效的语言配置列表（若宿主未注册则返回 undefined，由调用方回退内置 14 语）。
 */
export const getConfiguredLocales = (): readonly LocaleOption[] | undefined =>
  configuredLocales ?? undefined;

/**
 * 获取当前生效的语言代码列表。
 */
export const getActiveLocales = (): readonly SupportedLocale[] =>
  configuredLocales ? configuredLocales.map((item) => item.value) : supportedLocales;

/**
 * 语言代码 → 语言包里语言名称键的驼峰后缀（'zh-TW' → 'zhTW'，'ar' → 'ar'）。
 * auth 的 lang<后缀> 与 preferences 的 general.languages.<后缀> 都按它命名。
 */
export const localeKeySuffix = (locale: string): string => {
  const [lang = '', region] = locale.split('-');
  return region ? `${lang.toLowerCase()}${region.toUpperCase()}` : lang.toLowerCase();
};

/**
 * 包内置的框架命名空间文案（common/auth/editor/preferences）。
 * 宿主把业务命名空间与之合并后传给 initI18n——同名命名空间宿主可整体覆盖。
 *
 * 只有回退语与第二基准静态内置；其余语言一律走 coreLocaleLoaders 懒加载。
 * 静态导入全部语言会把 14 语 core 文案整体打进宿主启动图，破坏宿主的
 * 「语言包按需加载」语义（宿主启动只应拉初始语言 + 回退语）。
 */
export const coreResources: Partial<Record<SupportedLocale, ResourceLanguage>> = {
  'zh-CN': zhCN,
  'en-US': enUS,
};

/**
 * 全量语言懒加载器（含 zh-CN/en-US，宿主可对任何语言统一走 loader）。
 * 动态 import 使每种语言的 4 个命名空间 JSON 打成独立 chunk：宿主在切换
 * 语言前 await 对应 loader 即可保证切换瞬间文案就绪。
 */
export const coreLocaleLoaders: Record<BuiltinLocale, () => Promise<ResourceLanguage>> &
  Partial<Record<string, () => Promise<ResourceLanguage>>> = {
  'zh-CN': () => import('./zh-CN').then((m) => m.default as ResourceLanguage),
  'en-US': () => import('./en-US').then((m) => m.default as ResourceLanguage),
  'zh-TW': () => import('./zh-TW').then((m) => m.default as ResourceLanguage),
  'ja-JP': () => import('./ja-JP').then((m) => m.default as ResourceLanguage),
  'ko-KR': () => import('./ko-KR').then((m) => m.default as ResourceLanguage),
  'es-ES': () => import('./es-ES').then((m) => m.default as ResourceLanguage),
  'fr-FR': () => import('./fr-FR').then((m) => m.default as ResourceLanguage),
  'ar-SA': () => import('./ar-SA').then((m) => m.default as ResourceLanguage),
  'de-DE': () => import('./de-DE').then((m) => m.default as ResourceLanguage),
  'pt-BR': () => import('./pt-BR').then((m) => m.default as ResourceLanguage),
  'ru-RU': () => import('./ru-RU').then((m) => m.default as ResourceLanguage),
  'vi-VN': () => import('./vi-VN').then((m) => m.default as ResourceLanguage),
  'th-TH': () => import('./th-TH').then((m) => m.default as ResourceLanguage),
  'id-ID': () => import('./id-ID').then((m) => m.default as ResourceLanguage),
};

/**
 * 语言母语名（不随界面语言变化）：语言菜单 / 偏好面板展示用。
 * 宿主的 localeOptions（含旗帜、RTL 标记）以此为准的扩展形态。
 */
export const localeNativeNames: Record<BuiltinLocale, string> & Partial<Record<string, string>> = {
  'zh-CN': '简体中文',
  'en-US': 'English',
  'zh-TW': '繁體中文',
  'ja-JP': '日本語',
  'ko-KR': '한국어',
  'es-ES': 'Español',
  'fr-FR': 'Français',
  'ar-SA': 'العربية',
  'de-DE': 'Deutsch',
  'pt-BR': 'Português',
  'ru-RU': 'Русский',
  'vi-VN': 'Tiếng Việt',
  'th-TH': 'ไทย',
  'id-ID': 'Bahasa Indonesia',
};

/** 语言旗帜 emoji（语言菜单展示用，母语名不随界面语言变化） */
export const localeFlags: Record<BuiltinLocale, string> & Partial<Record<string, string>> = {
  'zh-CN': '🇨🇳',
  'en-US': '🇺🇸',
  'zh-TW': '🇹🇼',
  'ja-JP': '🇯🇵',
  'ko-KR': '🇰🇷',
  'es-ES': '🇪🇸',
  'fr-FR': '🇫🇷',
  'ar-SA': '🇸🇦',
  'de-DE': '🇩🇪',
  'pt-BR': '🇧🇷',
  'ru-RU': '🇷🇺',
  'vi-VN': '🇻🇳',
  'th-TH': '🇹🇭',
  'id-ID': '🇮🇩',
};

export const CORE_NAMESPACES = Object.keys(zhCN);
