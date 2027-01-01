import { Select } from 'antd';
import { useLocaleSync } from '../../../i18n';
import {
  getConfiguredLocales,
  supportedLocales,
  type LocaleOption,
} from '../../../locales';
import { usePreferencesStore } from '../../../preferences';

// 内置语言菜单用各语言的母语名（不随界面语言变化）
const localeLabels: Record<string, string> = {
  'zh-CN': '🇨🇳 简体中文',
  'en-US': '🇺🇸 English',
  'zh-TW': '🇹🇼 繁體中文',
  'ja-JP': '🇯🇵 日本語',
  'ko-KR': '🇰🇷 한국어',
  'es-ES': '🇪🇸 Español',
  'fr-FR': '🇫🇷 Français',
};

export interface LocaleSwitcherProps {
  /** 可选：宿主传入的语言切换项；未传时取 configureLocales()，再回退包内 7 语 */
  locales?: readonly LocaleOption[];
}

export const LocaleSwitcher = ({ locales }: LocaleSwitcherProps = {}) => {
  const { changeLocale } = useLocaleSync();
  const sourceLocales = locales ?? getConfiguredLocales();
  const options = sourceLocales
    ? sourceLocales.map((item) => ({
        value: item.value,
        label: item.flag
          ? `${item.flag} ${item.label ?? item.value}`
          : (item.label ?? localeLabels[item.value] ?? item.value),
      }))
    : supportedLocales.map((lng) => ({
        label: localeLabels[lng] ?? lng,
        value: lng,
      }));

  return (
    <Select
      size="small"
      value={usePreferencesStore((s) => s.preferences.app.locale)}
      options={options}
      onChange={(value) => changeLocale(value)}
    />
  );
};
