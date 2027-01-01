import { Select } from 'antd';
import { useLocaleSync } from '../../../i18n';
import {
  getConfiguredLocales,
  localeFlags,
  localeNativeNames,
  supportedLocales,
  type LocaleOption,
} from '../../../locales';
import { usePreferencesStore } from '../../../preferences';

// 旗帜 + 母语名（不随界面语言变化），14 语单一事实源在 locales 注册表
const localeLabel = (lng: string) => {
  const flag = localeFlags[lng];
  const name = localeNativeNames[lng] ?? lng;
  return flag ? `${flag} ${name}` : name;
};

export interface LocaleSwitcherProps {
  /** 可选：宿主传入的语言切换项；未传时取 configureLocales()，再回退包内 14 语 */
  locales?: readonly LocaleOption[];
}

export const LocaleSwitcher = ({ locales }: LocaleSwitcherProps = {}) => {
  const { changeLocale } = useLocaleSync();
  const sourceLocales = locales ?? getConfiguredLocales();
  const options = sourceLocales
    ? sourceLocales.map((item) => ({
        value: item.value,
        label: item.flag
          ? `${item.flag} ${item.label ?? localeNativeNames[item.value] ?? item.value}`
          : (item.label ?? localeLabel(item.value)),
      }))
    : supportedLocales.map((lng) => ({
        label: localeLabel(lng),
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
