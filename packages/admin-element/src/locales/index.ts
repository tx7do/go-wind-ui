/**
 * 包内置框架文案（core 命名空间）导出壳。
 *
 * 2026-11-17 起数据清空：core 文案跟着视图走，全部由宿主自带（vue-element
 * 宿主的 src/locales/{zh-CN,en-US}/core.json 深合并覆盖本导出，键结构兼容）。
 * 包本身不渲染任何 core.* 文案（dist 实证零字面引用），不再内置业务默认值。
 * 保留空导出是为了宿主的 `import { coreLocaleModules }` 不 break；新宿主
 * 请自带 core.json。
 *
 * zh-TW / ja-JP / ko-KR / es-ES / fr-FR 只有空壳：对应语言的 core.json 由宿主
 * 提供，这里登记键位让 coreLocaleModules 的语言集合与 supportedLocales 一致。
 */
import zhCN from "./zh-CN/core.json";
import enUS from "./en-US/core.json";

/**
 * 包支持的全部 UI 语言（顺序即语言菜单顺序，首项为回退语言）。
 * 偏好设置类型、Element Plus 语言包映射、偏好面板语言项都从它派生。
 */
export const supportedLocales = [
  "zh-CN",
  "en-US",
  "zh-TW",
  "ja-JP",
  "ko-KR",
  "es-ES",
  "fr-FR",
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
  dir?: "ltr" | "rtl";
}

export const FALLBACK_LOCALE: BuiltinLocale = "zh-CN";

let configuredLocales: readonly LocaleOption[] | null = null;

/**
 * 注册宿主自定义的语言列表（可选）。未调用时偏好面板默认使用 7 语内置列表。
 */
export const configureLocales = (locales?: readonly LocaleOption[] | null): void => {
  configuredLocales = locales && locales.length > 0 ? [...locales] : null;
};

/**
 * 获取当前生效的语言配置列表（若宿主未注册则返回 undefined）。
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
 * preferences 的 general.languages.<后缀> 按它命名。
 */
export const localeKeySuffix = (locale: string): string => {
  const [lang = "", region] = locale.split("-");
  return region ? `${lang.toLowerCase()}${region.toUpperCase()}` : lang.toLowerCase();
};

const empty = {};

export const coreLocaleModules: Record<string, () => Promise<{ default: unknown }>> = {
  "zh-CN": async () => ({ default: zhCN }),
  "en-US": async () => ({ default: enUS }),
  "zh-TW": async () => ({ default: empty }),
  "ja-JP": async () => ({ default: empty }),
  "ko-KR": async () => ({ default: empty }),
  "es-ES": async () => ({ default: empty }),
  "fr-FR": async () => ({ default: empty }),
};
