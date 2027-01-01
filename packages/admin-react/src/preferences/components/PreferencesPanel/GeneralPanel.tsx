import React from 'react';
import { Select, Switch } from 'antd';
import { useTranslation } from 'react-i18next';
import { usePreferencesStore } from '../../store';
import type { SupportedLanguagesType } from '../../types';
import {
  getConfiguredLocales,
  localeKeySuffix,
  supportedLocales,
  type LocaleOption,
} from '../../../locales';
import './GeneralPanel.style.less';

/** 页面切换动画选项 */
const TRANSITION_OPTIONS = [
  { label: 'general.transitions.fade', value: 'fade', icon: '✨' },
  { label: 'general.transitions.fadeDown', value: 'fade-down', icon: '️' },
  { label: 'general.transitions.fadeSlide', value: 'fade-slide', icon: '↔️' },
  { label: 'general.transitions.fadeUp', value: 'fade-up', icon: '⬆️' },
];

export interface GeneralPanelProps {
  /** 可选：宿主传入的语言下拉选项；未传时取 configureLocales()，再回退包内 supportedLocales */
  locales?: readonly LocaleOption[];
}

export const GeneralPanel: React.FC<GeneralPanelProps> = ({ locales }) => {
  const { preferences, setPreferences } = usePreferencesStore();
  const { t } = useTranslation('preferences');

  const sourceLocales = locales ?? getConfiguredLocales();
  const languageOptions = sourceLocales
    ? sourceLocales.map((opt) => ({
        value: opt.value,
        label: opt.label ?? t(`general.languages.${localeKeySuffix(opt.value)}`, { defaultValue: opt.value }),
      }))
    : supportedLocales.map((value) => ({
        value,
        label: t(`general.languages.${localeKeySuffix(value)}`),
      }));

  const handleLanguageChange = (locale: SupportedLanguagesType) => {
    setPreferences({ app: { locale } });
  };

  return (
    <div className="general-panel">
      <section className="general-section">
        <h3 className="section-title">{t('general.general')}</h3>

        <div className="preference-item">
          <span>{t('general.language')}</span>
          <Select
            value={preferences.app.locale}
            options={languageOptions}
            onChange={handleLanguageChange}
            style={{ width: 200 }}
          />
        </div>

        <div className="preference-item">
          <span>{t('general.dynamicTitle')}</span>
          <Switch
            checked={preferences.app.dynamicTitle}
            onChange={(checked) => setPreferences({ app: { dynamicTitle: checked } })}
          />
        </div>

        <div className="preference-item">
          <span>{t('general.watermark')}</span>
          <Switch
            checked={preferences.app.watermark}
            onChange={(checked) => setPreferences({ app: { watermark: checked } })}
          />
        </div>

        <div className="preference-item">
          <span>{t('general.checkUpdates')}</span>
          <Switch
            checked={preferences.app.enableCheckUpdates}
            onChange={(checked) => setPreferences({ app: { enableCheckUpdates: checked } })}
          />
        </div>
      </section>

      <section className="general-section">
        <h3 className="section-title">{t('general.animation')}</h3>

        <div className="preference-item">
          <span>{t('general.progressBar')}</span>
          <Switch
            checked={preferences.transition.progress}
            onChange={(checked) => setPreferences({ transition: { progress: checked } })}
          />
        </div>

        <div className="preference-item">
          <span>{t('general.loading')}</span>
          <Switch
            checked={preferences.transition.loading}
            onChange={(checked) => setPreferences({ transition: { loading: checked } })}
          />
        </div>

        <div className="preference-item">
          <span>{t('general.pageTransition')}</span>
          <Switch
            checked={preferences.transition.enable}
            onChange={(checked) => setPreferences({ transition: { enable: checked } })}
          />
        </div>

        <div
          className={`transition-animations ${!preferences.transition.enable ? 'disabled' : ''}`}
        >
          <div className="transition-grid">
            {TRANSITION_OPTIONS.map((option) => (
              <div
                key={option.value}
                className="transition-wrapper"
                onClick={() => {
                  if (preferences.transition.enable) {
                    setPreferences({ transition: { name: option.value } });
                  }
                }}
              >
                <div
                  className={`transition-item ${preferences.transition.name === option.value ? 'active' : ''}`}
                >
                  <div className="transition-preview">
                    <div className={`animation-box ${option.value}`} />
                  </div>
                </div>
                <span className="transition-label">{t(option.label)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
