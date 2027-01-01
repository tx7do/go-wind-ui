import type { Locale } from 'vue-i18n';

import type {
  ImportLocaleFn,
  LoadMessageFn,
  LocaleOption,
  LocaleSetupOptions,
  SupportedLanguagesType,
} from './typing';

import { type App, unref } from 'vue';
import { createI18n } from 'vue-i18n';

import { useSimpleLocale } from '../core/composables';

const i18n = createI18n({
  globalInjection: true,
  legacy: false,
  locale: '',
  messages: {},
});

// 语言包静态枚举：源码形态包位于 node_modules 内，vite 的 import.meta.glob 插件
// 不展开 node_modules 路径下的文件（localesMap 会得到空集、框架文案全 raw），
// 故以静态 import 等价替换 glob（loadLocalesMapFromDir 只要求「路径键 → 懒加载」形状）。
import authenticationEn from './langs/en-US/authentication.json';
import authenticationZh from './langs/zh-CN/authentication.json';
import commonEn from './langs/en-US/common.json';
import commonZh from './langs/zh-CN/common.json';
import preferencesEn from './langs/en-US/preferences.json';
import preferencesZh from './langs/zh-CN/preferences.json';
import uiEn from './langs/en-US/ui.json';
import uiZh from './langs/zh-CN/ui.json';
import authenticationZhTw from './langs/zh-TW/authentication.json';
import commonZhTw from './langs/zh-TW/common.json';
import preferencesZhTw from './langs/zh-TW/preferences.json';
import uiZhTw from './langs/zh-TW/ui.json';
import authenticationJaJp from './langs/ja-JP/authentication.json';
import commonJaJp from './langs/ja-JP/common.json';
import preferencesJaJp from './langs/ja-JP/preferences.json';
import uiJaJp from './langs/ja-JP/ui.json';
import authenticationKoKr from './langs/ko-KR/authentication.json';
import commonKoKr from './langs/ko-KR/common.json';
import preferencesKoKr from './langs/ko-KR/preferences.json';
import uiKoKr from './langs/ko-KR/ui.json';
import authenticationEsEs from './langs/es-ES/authentication.json';
import commonEsEs from './langs/es-ES/common.json';
import preferencesEsEs from './langs/es-ES/preferences.json';
import uiEsEs from './langs/es-ES/ui.json';
import authenticationFrFr from './langs/fr-FR/authentication.json';
import commonFrFr from './langs/fr-FR/common.json';
import preferencesFrFr from './langs/fr-FR/preferences.json';
import uiFrFr from './langs/fr-FR/ui.json';

const modules: Record<string, () => Promise<{ default: unknown }>> = {
  './langs/en-US/authentication.json': async () => ({ default: authenticationEn }),
  './langs/zh-CN/authentication.json': async () => ({ default: authenticationZh }),
  './langs/en-US/common.json': async () => ({ default: commonEn }),
  './langs/zh-CN/common.json': async () => ({ default: commonZh }),
  './langs/en-US/preferences.json': async () => ({ default: preferencesEn }),
  './langs/zh-CN/preferences.json': async () => ({ default: preferencesZh }),
  './langs/en-US/ui.json': async () => ({ default: uiEn }),
  './langs/zh-CN/ui.json': async () => ({ default: uiZh }),
  './langs/zh-TW/authentication.json': async () => ({ default: authenticationZhTw }),
  './langs/zh-TW/common.json': async () => ({ default: commonZhTw }),
  './langs/zh-TW/preferences.json': async () => ({ default: preferencesZhTw }),
  './langs/zh-TW/ui.json': async () => ({ default: uiZhTw }),
  './langs/ja-JP/authentication.json': async () => ({ default: authenticationJaJp }),
  './langs/ja-JP/common.json': async () => ({ default: commonJaJp }),
  './langs/ja-JP/preferences.json': async () => ({ default: preferencesJaJp }),
  './langs/ja-JP/ui.json': async () => ({ default: uiJaJp }),
  './langs/ko-KR/authentication.json': async () => ({ default: authenticationKoKr }),
  './langs/ko-KR/common.json': async () => ({ default: commonKoKr }),
  './langs/ko-KR/preferences.json': async () => ({ default: preferencesKoKr }),
  './langs/ko-KR/ui.json': async () => ({ default: uiKoKr }),
  './langs/es-ES/authentication.json': async () => ({ default: authenticationEsEs }),
  './langs/es-ES/common.json': async () => ({ default: commonEsEs }),
  './langs/es-ES/preferences.json': async () => ({ default: preferencesEsEs }),
  './langs/es-ES/ui.json': async () => ({ default: uiEsEs }),
  './langs/fr-FR/authentication.json': async () => ({ default: authenticationFrFr }),
  './langs/fr-FR/common.json': async () => ({ default: commonFrFr }),
  './langs/fr-FR/preferences.json': async () => ({ default: preferencesFrFr }),
  './langs/fr-FR/ui.json': async () => ({ default: uiFrFr }),
};

const { setSimpleLocale } = useSimpleLocale();

const localesMap = loadLocalesMapFromDir(
  /\.\/langs\/([^/]+)\/(.*)\.json$/,
  modules,
);
let loadMessages: LoadMessageFn;
let configuredLocales: readonly LocaleOption[] | null = null;

function configureLocales(locales?: readonly LocaleOption[] | null) {
  configuredLocales = locales && locales.length > 0 ? [...locales] : null;
}

function getConfiguredLocales(): readonly LocaleOption[] | undefined {
  return configuredLocales ?? undefined;
}

/**
 * Load locale modules
 * @param modules
 */
function loadLocalesMap(modules: Record<string, () => Promise<unknown>>) {
  const localesMap: Record<Locale, ImportLocaleFn> = {};

  for (const [path, loadLocale] of Object.entries(modules)) {
    const key = path.match(/([\w-]*)\.(json)/)?.[1];
    if (key) {
      localesMap[key] = loadLocale as ImportLocaleFn;
    }
  }
  return localesMap;
}

/**
 * Load locale modules with directory structure
 * @param regexp - Regular expression to match language and file names
 * @param modules - The modules object containing paths and import functions
 * @returns A map of locales to their corresponding import functions
 */
function loadLocalesMapFromDir(
  regexp: RegExp,
  modules: Record<string, () => Promise<unknown>>,
): Record<Locale, ImportLocaleFn> {
  const localesRaw: Record<Locale, Record<string, () => Promise<unknown>>> = {};
  const localesMap: Record<Locale, ImportLocaleFn> = {};

  // Iterate over the modules to extract language and file names
  for (const path in modules) {
    const match = path.match(regexp);
    if (match) {
      const [_, locale, fileName] = match;
      if (locale && fileName) {
        if (!localesRaw[locale]) {
          localesRaw[locale] = {};
        }
        if (modules[path]) {
          localesRaw[locale][fileName] = modules[path];
        }
      }
    }
  }

  // Convert raw locale data into async import functions
  for (const [locale, files] of Object.entries(localesRaw)) {
    localesMap[locale] = async () => {
      const messages: Record<string, any> = {};
      for (const [fileName, importFn] of Object.entries(files)) {
        messages[fileName] = ((await importFn()) as any)?.default;
      }
      return { default: messages };
    };
  }

  return localesMap;
}

/**
 * Set i18n language
 * @param locale
 */
function setI18nLanguage(locale: Locale) {
  i18n.global.locale.value = locale;

  const html = document?.querySelector('html');
  html?.setAttribute('lang', locale);
  const dir = configuredLocales?.find((item) => item.value === locale)?.dir;
  if (dir) {
    html?.setAttribute('dir', dir);
  }
}

async function setupI18n(app: App, options: LocaleSetupOptions = {}) {
  const { defaultLocale = 'zh-CN' } = options;
  if (options.locales) {
    configureLocales(options.locales);
  }
  // app可以自行扩展一些第三方库和组件库的国际化
  loadMessages = options.loadMessages || (async () => ({}));
  app.use(i18n);
  await loadLocaleMessages(defaultLocale);

  // 在控制台打印警告
  i18n.global.setMissingHandler((locale, key) => {
    if (options.missingWarn && key.includes('.')) {
      console.warn(
        `[intlify] Not found '${key}' key in '${locale}' locale messages.`,
      );
    }
  });
}

/**
 * Load locale messages
 * @param lang
 */
async function loadLocaleMessages(lang: SupportedLanguagesType) {
  if (unref(i18n.global.locale) === lang) {
    return setI18nLanguage(lang);
  }
  setSimpleLocale(lang);

  const message = await localesMap[lang]?.();

  if (message?.default) {
    i18n.global.setLocaleMessage(lang, message.default);
  }

  const mergeMessage = await loadMessages(lang);
  i18n.global.mergeLocaleMessage(lang, mergeMessage);

  return setI18nLanguage(lang);
}

export {
  configureLocales,
  getConfiguredLocales,
  i18n,
  loadLocaleMessages,
  loadLocalesMap,
  loadLocalesMapFromDir,
  setupI18n,
};
