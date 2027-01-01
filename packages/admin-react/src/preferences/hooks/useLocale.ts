import { useCallback, useMemo } from 'react';

import type { Locale } from 'antd/es/locale';

import {
  getConfiguredLocales,
  localeNativeNames,
  supportedLocales as availableLocales,
  type LocaleOption,
} from '../../locales';
import { antdLocaleMap } from '../component-locales';
import { usePreferences } from './usePreferences';
import type { SupportedLanguagesType } from '../types/layout';

/**
 * Ant Design 语言包映射（14 语）迁移至 ../component-locales.ts：
 * ThemeProvider 与本 Hook 共用一份，ar-SA 以 ar_EG 承接。
 */

export interface UseLocaleOptions {
  /** 可选：宿主传入的语言配置列表；未传时取 configureLocales()，再回退包内 supportedLocales */
  locales?: readonly LocaleOption[];
}

/**
 * 语言切换 Hook
 * 提供便捷的语言切换和管理功能，同时支持 Ant Design 国际化
 */
export function useLocale(options?: UseLocaleOptions) {
  const { app, updateApp, preferences } = usePreferences();

  const configured = options?.locales ?? getConfiguredLocales();
  const localeList = useMemo<readonly SupportedLanguagesType[]>(
    () => (configured ? configured.map((item) => item.value) : availableLocales),
    [configured],
  );

  // 当前语言
  const locale = app.locale;

  // 是否为中文（简体；繁体走 zh-TW）
  const isZhCN = locale === 'zh-CN';

  // 是否为英文
  const isEnUS = locale === 'en-US';

  // Ant Design 语言包
  const antdLocale = useMemo(() => {
    const fromOption = configured?.find((item) => item.value === locale)?.antdLocale as Locale | undefined;
    return fromOption ?? antdLocaleMap[locale] ?? antdLocaleMap['zh-CN'];
  }, [configured, locale]);

  // 切换语言
  const setLocale = useCallback(
    (newLocale: SupportedLanguagesType) => {
      updateApp({ locale: newLocale });
    },
    [updateApp],
  );

  // 切换到中文
  const setZhCN = useCallback(() => {
    setLocale('zh-CN');
  }, [setLocale]);

  // 切换到英文
  const setEnUS = useCallback(() => {
    setLocale('en-US');
  }, [setLocale]);

  // 按当前生效语言列表顺序切到下一个语言（兜底：当前值不在列表里则回 zh-CN）
  const toggleLocale = useCallback(() => {
    const index = localeList.indexOf(locale);
    const next = localeList[(index + 1) % localeList.length] ?? 'zh-CN';
    setLocale(next);
  }, [localeList, locale, setLocale]);

  // 获取语言显示名称（优先取外部传入 label，其次母语名，不随界面语言变化）
  const getLocaleName = useCallback(
    (lang: SupportedLanguagesType): string => {
      const customLabel = configured?.find((item) => item.value === lang)?.label;
      if (customLabel) return customLabel;
      return localeNativeNames[lang] ?? lang;
    },
    [configured],
  );

  // 当前语言的显示名称
  const localeName = getLocaleName(locale);

  // 获取所有支持的语言列表
  const supportedLocales: Array<{
    value: SupportedLanguagesType;
    label: string;
  }> = localeList.map((value) => ({ value, label: getLocaleName(value) }));

  return {
    // 当前语言
    locale,
    localeName,

    // Ant Design 语言包
    antdLocale,

    // 语言判断
    isZhCN,
    isEnUS,

    // 切换方法
    setLocale,
    setZhCN,
    setEnUS,
    toggleLocale,

    // 辅助方法
    getLocaleName,
    supportedLocales,

    // 完整偏好设置（供高级使用）
    preferences,
  };
}
