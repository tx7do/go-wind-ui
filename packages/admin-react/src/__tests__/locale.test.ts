import { describe, expect, it } from 'vitest';
import {
  CORE_NAMESPACES,
  FALLBACK_LOCALE,
  coreLocaleLoaders,
  coreResources,
  localeKeySuffix,
  supportedLocales,
} from '../locales';
import { matchBrowserLanguage } from '../i18n';

describe('supportedLocales（14 语与懒加载约定）', () => {
  it('回退语言排首位；静态资源仅含 zh-CN/en-US，懒加载器覆盖全量 14 语', async () => {
    expect(supportedLocales[0]).toBe(FALLBACK_LOCALE);
    expect(Object.keys(coreResources).sort()).toEqual(['en-US', 'zh-CN']);
    for (const locale of supportedLocales) {
      expect(typeof coreLocaleLoaders[locale]).toBe('function');
      const bundle = await coreLocaleLoaders[locale]();
      expect(Object.keys(bundle).sort()).toEqual([...CORE_NAMESPACES].sort());
    }
  });

  it('localeKeySuffix 生成语言名称键的驼峰后缀', () => {
    expect(supportedLocales.map(localeKeySuffix)).toEqual([
      'zhCN',
      'enUS',
      'zhTW',
      'jaJP',
      'koKR',
      'esES',
      'frFR',
      'arSA',
      'deDE',
      'ptBR',
      'ruRU',
      'viVN',
      'thTH',
      'idID',
    ]);
  });

  it('matchBrowserLanguage：精确匹配 → 中文按文字体系分流 → 同主语言首个', () => {
    expect(matchBrowserLanguage('ja-JP')).toBe('ja-JP');
    expect(matchBrowserLanguage('zh-TW')).toBe('zh-TW');
    // 繁体地区未单列语言时不能按数组顺序落到 zh-CN
    expect(matchBrowserLanguage('zh-HK')).toBe('zh-TW');
    expect(matchBrowserLanguage('zh-Hant-TW')).toBe('zh-TW');
    expect(matchBrowserLanguage('zh-SG')).toBe('zh-CN');
    expect(matchBrowserLanguage('zh')).toBe('zh-CN');
    expect(matchBrowserLanguage('ja')).toBe('ja-JP');
    expect(matchBrowserLanguage('fr-CA')).toBe('fr-FR');
    expect(matchBrowserLanguage('ko-KR')).toBe('ko-KR');
    expect(matchBrowserLanguage('de-DE')).toBe('de-DE');
    expect(matchBrowserLanguage('pt-PT')).toBe('pt-BR');
    expect(matchBrowserLanguage('ar-AE')).toBe('ar-SA');
    expect(matchBrowserLanguage('sv-SE')).toBeUndefined();
  });
});
