---
"@go-wind/admin-react": minor
---

Support 14 locales end-to-end and lazy-load core locale bundles

- `supportedLocales` / `SupportedLanguagesType` / `localeNativeNames` / `localeFlags` extend to 14 languages (zh-CN, en-US, zh-TW, ja-JP, ko-KR, es-ES, fr-FR, ar-SA, de-DE, pt-BR, ru-RU, vi-VN, th-TH, id-ID).
- `coreResources` now ships only zh-CN/en-US statically; the new `coreLocaleLoaders` map lazy-loads every language's core namespaces (auth/common/editor/preferences) so hosts can keep boot requests to the fallback + active language only.
- `configureAdminRuntime` accepts `ensureLocaleBundle(locale)`: `useLocaleSync` awaits it before `changeLanguage`, so switching to a not-yet-loaded language never flashes raw keys.
- `useI18n().changeLocale` now writes the preferences store instead of calling `i18n.changeLanguage` directly, routing every switch through `useLocaleSync` (lazy-load aware).
- antd / ProComponents locale maps cover all 14 languages (`antdLocaleMap` / `proIntlMap` in `preferences/component-locales`); ar-SA maps to ar_EG (antd has no ar-SA variant).
- Language pickers (LocaleSwitcher, PreferencesPanel general panel) list all 14 languages with native names; browser-locale detection covers the full set.
- `useLocaleSync` no longer forces `<html dir="ltr">`; hosts owning RTL (e.g. ar-SA) manage direction themselves.
