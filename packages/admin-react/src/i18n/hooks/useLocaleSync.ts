import { useCallback, useEffect, useRef } from 'react';

import { getEnsureLocaleBundle } from '../../env';
import { useI18n } from './useI18n';
import { usePreferencesStore } from '../../preferences';
import type { SupportedLocale } from '../../locales';

export const useLocaleSync = () => {
  const { i18n } = useI18n();
  // 使用稳定的选择器，避免每次渲染创建新对象
  const locale = usePreferencesStore((state) => state.preferences.app.locale);
  const setPreferences = usePreferencesStore((state) => state.setPreferences);

  // 标记是否已初始化
  const initialized = useRef(false);

  // preferences 变更 → （宿主注入的懒加载钩子）→ 切换 i18n 语言
  useEffect(() => {
    if (locale && i18n.language !== locale) {
      const ensure = getEnsureLocaleBundle();
      const apply = async () => {
        if (ensure) {
          try {
            await ensure(locale);
          } catch (error) {
            // 不吞错：加载失败带出原始错误后继续切换，i18next 按 fallbackLng
            // 降级显示回退语而不是裸 key；下次切换同语言时钩子内部会重试
            console.error('[useLocaleSync] ensure locale bundle failed:', locale, error);
          }
        }
        await i18n.changeLanguage(locale);
      };
      apply().catch((error) => {
        console.error('Failed to switch language:', error);
      });
    }
    // 同步 <html lang>：切换语言后必须更新，否则屏幕阅读器/浏览器翻译/a11y
    // 仍按旧语言工作。<html dir> 不在此处处理——宿主按语言的 RTL 标记经
    // direction store 统一管理（此前硬编码 'ltr' 会与 ar-SA 的 rtl 打架）。
    if (locale) {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  // i18n 初始化后，只在第一次反向同步到 store
  useEffect(() => {
    if (i18n.isInitialized && !locale && !initialized.current) {
      initialized.current = true;
      const detected = i18n.language as SupportedLocale;
      setPreferences({ app: { locale: detected } });
    }
  }, [i18n.isInitialized, locale, setPreferences]);

  // 便捷切换方法
  const changeLocale = useCallback(
    (newLocale: SupportedLocale) => {
      setPreferences({ app: { locale: newLocale } });
    },
    [setPreferences],
  );

  return { changeLocale };
};
