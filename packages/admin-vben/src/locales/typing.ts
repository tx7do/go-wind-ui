export const SUPPORTED_LOCALES = [
  'zh-CN',
  'en-US',
  'zh-TW',
  'ja-JP',
  'ko-KR',
  'es-ES',
  'fr-FR',
] as const;

export type BuiltinLocale = (typeof SUPPORTED_LOCALES)[number];

/**
 * Supported UI language type: preserves autocomplete for the 7 built-in locales
 * while allowing hosts to pass any BCP-47 string (e.g. 'de-DE', 'pt-BR', 'ar-SA').
 */
export type SupportedLanguagesType = BuiltinLocale | (string & {});

export interface LocaleOption {
  label: string;
  value: SupportedLanguagesType;
  /** Optional text direction ('ltr' | 'rtl') for languages like Arabic. */
  dir?: 'ltr' | 'rtl';
}

export type ImportLocaleFn = () => Promise<{ default: Record<string, string> }>;

export type LoadMessageFn = (
  lang: SupportedLanguagesType,
) => Promise<Record<string, string> | undefined>;

export interface LocaleSetupOptions {
  /**
   * Default language
   * @default zh-CN
   */
  defaultLocale?: SupportedLanguagesType;
  /**
   * Optional host-supplied language list (overrides built-in SUPPORT_LANGUAGES metadata)
   */
  locales?: readonly LocaleOption[];
  /**
   * Load message function
   * @param lang
   * @returns
   */
  loadMessages?: LoadMessageFn;
  /**
   * Whether to warn when the key is not found
   */
  missingWarn?: boolean;
}
