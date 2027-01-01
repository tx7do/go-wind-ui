import type { ResourceLanguage } from 'i18next';
import enUS from './en-US';
import zhCN from './zh-CN';
import zhTW from './zh-TW';
import jaJP from './ja-JP';
import koKR from './ko-KR';
import esES from './es-ES';
import frFR from './fr-FR';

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
] as const;

export type BuiltinLocale = (typeof supportedLocales)[number];

/**
 * 支持的 UI 语言类型：内置 7 语保留自动补全，同时允许宿主传入任意 BCP-47 字符串
 * （如 'de-DE'、'pt-BR'、'ru-RU'、'ar-SA'）。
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
 * 注册宿主自定义的语言列表（可选）。未调用时包内组件默认使用 7 语内置列表。
 */
export const configureLocales = (locales?: readonly LocaleOption[] | null): void => {
  configuredLocales = locales && locales.length > 0 ? [...locales] : null;
};

/**
 * 获取当前生效的语言配置列表（若宿主未注册则返回 undefined，由调用方回退内置 7 语）。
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
 */
export const coreResources: Record<BuiltinLocale, ResourceLanguage> &
  Partial<Record<string, ResourceLanguage>> = {
  'zh-CN': zhCN,
  'en-US': enUS,
  'zh-TW': zhTW,
  'ja-JP': jaJP,
  'ko-KR': koKR,
  'es-ES': esES,
  'fr-FR': frFR,
};

export const CORE_NAMESPACES = Object.keys(zhCN);
