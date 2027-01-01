---
'@go-wind/admin-react': minor
'@go-wind/admin-element': minor
'@go-wind/admin-vben': minor
---

feat(i18n): 三个机制包的语言从 zh-CN/en-US 扩到 7 语（zh-TW / ja-JP / ko-KR / es-ES / fr-FR）

- `supportedLocales` 成为唯一真相源：偏好设置语言类型、语言菜单（`LocaleSwitcher` / 偏好面板语言项 / `SUPPORT_LANGUAGES`）、i18n `supportedLngs`、antd / Element Plus / Ant Design Vue / ProComponents / vxe 的组件库语言包映射都从它派生；
- admin-react：内置框架文案 `coreResources` 补 5 语（common/auth/editor/preferences），`useLocale` 的 antd locale 映射与语言名、`matchBrowserLanguage` 新增中文繁简分流（`zh-HK` → `zh-TW` 而非按数组顺序落 `zh-CN`），`GeneralPanel` 语言项由 `supportedLocales` 生成，`ThemeProvider` 的 ProComponents Intl 覆盖 5 语；
- admin-element：`elementPlusLocales` 补 5 语，`GeneralPanel.vue` 语言项由 `supportedLocales` 生成，`coreLocaleModules` 为 5 语登记空壳（文案由宿主提供），新增导出 `supportedLocales` / `localeKeySuffix`；
- admin-vben：`SupportedLanguagesType` / `SUPPORT_LANGUAGES` / 内置 `langs/<lang>/*.json` 补 5 语，`useSimpleLocale` 的 `getMessages` 未知语言回落 `zh-CN`（此前返回 `undefined` 会在切换时抛 TypeError）；
- 语言菜单展示名为各语言母语名，除 简体中文/繁體中文/日本語/한국어 外均保持原文不翻译；
- 开放外部语言注入（100% 向后兼容）：`SupportedLocale` / `SupportedLanguagesType` 放宽为 `BuiltinLocale | (string & {})`（保留内置 7 语补全，同时支持宿主传任意 BCP-47 代码如 `de-DE` / `pt-BR` / `ar-SA`）；新增 `LocaleOption`（含 `label` / `flag` / `dir` / 可选组件库语言包）与 `configureLocales` / `getConfiguredLocales`；`ThemeProvider` / `GeneralPanel` / `LocaleSwitcher` / `useLocale` / `setupI18n` 均支持外部传入 `locales` 并自动同步 `dir`（预留 RTL 支持）。
