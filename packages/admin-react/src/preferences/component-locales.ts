import arEG from 'antd/locale/ar_EG';
import deDE from 'antd/locale/de_DE';
import enUS from 'antd/locale/en_US';
import esES from 'antd/locale/es_ES';
import frFR from 'antd/locale/fr_FR';
import idID from 'antd/locale/id_ID';
import jaJP from 'antd/locale/ja_JP';
import koKR from 'antd/locale/ko_KR';
import ptBR from 'antd/locale/pt_BR';
import ruRU from 'antd/locale/ru_RU';
import thTH from 'antd/locale/th_TH';
import viVN from 'antd/locale/vi_VN';
import zhCN from 'antd/locale/zh_CN';
import zhTW from 'antd/locale/zh_TW';
import type { Locale } from 'antd/es/locale';
import {
  arEGIntl,
  deDEIntl,
  enUSIntl,
  esESIntl,
  frFRIntl,
  idIDIntl,
  jaJPIntl,
  koKRIntl,
  ptBRIntl,
  ruRUIntl,
  thTHIntl,
  viVNIntl,
  zhCNIntl,
  zhTWIntl,
} from '@ant-design/pro-components';
import type { IntlType } from '@ant-design/pro-components';
import type { BuiltinLocale } from '../locales';

/**
 * 组件库语言包映射（14 语），ThemeProvider 与 useLocale 共用。
 * antd 无 ar-SA 变体，以 ar_EG 承接（组件词条为标准阿拉伯语，
 * 日期历法由 dayjs 的 ar-sa 在宿主侧单独跟随）。
 */
export const antdLocaleMap: Record<BuiltinLocale, Locale> & Partial<Record<string, Locale>> = {
  'zh-CN': zhCN,
  'en-US': enUS,
  'zh-TW': zhTW,
  'ja-JP': jaJP,
  'ko-KR': koKR,
  'es-ES': esES,
  'fr-FR': frFR,
  'ar-SA': arEG,
  'de-DE': deDE,
  'pt-BR': ptBR,
  'ru-RU': ruRU,
  'vi-VN': viVN,
  'th-TH': thTH,
  'id-ID': idID,
};

/**
 * ProComponents 内置 intl 单例映射（14 语）。ar-SA 同样以 ar_EG 承接。
 */
export const proIntlMap: Record<BuiltinLocale, IntlType> & Partial<Record<string, IntlType>> = {
  'zh-CN': zhCNIntl,
  'en-US': enUSIntl,
  'zh-TW': zhTWIntl,
  'ja-JP': jaJPIntl,
  'ko-KR': koKRIntl,
  'es-ES': esESIntl,
  'fr-FR': frFRIntl,
  'ar-SA': arEGIntl,
  'de-DE': deDEIntl,
  'pt-BR': ptBRIntl,
  'ru-RU': ruRUIntl,
  'vi-VN': viVNIntl,
  'th-TH': thTHIntl,
  'id-ID': idIDIntl,
};
