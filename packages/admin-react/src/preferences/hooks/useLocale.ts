import {useCallback, useMemo} from 'react';

import zhCN from 'antd/locale/zh_CN';
import enUS from 'antd/locale/en_US';
import zhTW from 'antd/locale/zh_TW';
import jaJP from 'antd/locale/ja_JP';
import koKR from 'antd/locale/ko_KR';
import esES from 'antd/locale/es_ES';
import frFR from 'antd/locale/fr_FR';
import type {Locale} from 'antd/es/locale';
import {useTranslation} from 'react-i18next';

import {usePreferences} from './usePreferences';
import type {SupportedLanguagesType} from '../types/layout';
import {
    getConfiguredLocales,
    localeKeySuffix,
    supportedLocales as availableLocales,
    type LocaleOption,
} from '../../locales';


/**
 * Ant Design 语言包映射（未知语言在取值处回落 zhCN）
 */
const antdLocales: Record<string, Locale> = {
    'zh-CN': zhCN,
    'en-US': enUS,
    'zh-TW': zhTW,
    'ja-JP': jaJP,
    'ko-KR': koKR,
    'es-ES': esES,
    'fr-FR': frFR,
};

export interface UseLocaleOptions {
    /** 可选：宿主传入的语言配置列表；未传时取 configureLocales()，再回退包内 supportedLocales */
    locales?: readonly LocaleOption[];
}

/**
 * 语言切换 Hook
 * 提供便捷的语言切换和管理功能，同时支持 Ant Design 国际化
 */
export function useLocale(options?: UseLocaleOptions) {
    const {app, updateApp, preferences} = usePreferences();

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
        return fromOption ?? antdLocales[locale] ?? zhCN;
    }, [configured, locale]);

    // 切换语言
    const setLocale = useCallback((newLocale: SupportedLanguagesType) => {
        updateApp({locale: newLocale});

        // 可选：刷新页面以应用语言变更
        // window.location.reload();
    }, [updateApp]);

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

    const {t} = useTranslation('auth');

    // 获取语言显示名称（优先取外部传入 label，其次 auth 命名空间的 lang<后缀> 键）
    const getLocaleName = useCallback((lang: SupportedLanguagesType): string => {
        const customLabel = configured?.find((item) => item.value === lang)?.label;
        if (customLabel) return customLabel;
        return t(`lang${localeKeySuffix(lang)}`, {defaultValue: lang});
    }, [configured, t]);

    // 当前语言的显示名称
    const localeName = getLocaleName(locale);

    // 获取所有支持的语言列表
    const supportedLocales: Array<{
        value: SupportedLanguagesType;
        label: string;
    }> = localeList.map((value) => ({value, label: getLocaleName(value)}));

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
