# @go-wind/admin-element

## 0.2.0

### Minor Changes

- [`f40bd8d`](https://github.com/tx7do/go-wind-ui/commit/f40bd8d90604caea0961e78fc586916d495d594b) Thanks [@tx7do](https://github.com/tx7do)! - feat(i18n): 三个机制包的语言从 zh-CN/en-US 扩到 7 语（zh-TW / ja-JP / ko-KR / es-ES / fr-FR）

  - `supportedLocales` 成为唯一真相源：偏好设置语言类型、语言菜单（`LocaleSwitcher` / 偏好面板语言项 / `SUPPORT_LANGUAGES`）、i18n `supportedLngs`、antd / Element Plus / Ant Design Vue / ProComponents / vxe 的组件库语言包映射都从它派生；
  - admin-react：内置框架文案 `coreResources` 补 5 语（common/auth/editor/preferences），`useLocale` 的 antd locale 映射与语言名、`matchBrowserLanguage` 新增中文繁简分流（`zh-HK` → `zh-TW` 而非按数组顺序落 `zh-CN`），`GeneralPanel` 语言项由 `supportedLocales` 生成，`ThemeProvider` 的 ProComponents Intl 覆盖 5 语；
  - admin-element：`elementPlusLocales` 补 5 语，`GeneralPanel.vue` 语言项由 `supportedLocales` 生成，`coreLocaleModules` 为 5 语登记空壳（文案由宿主提供），新增导出 `supportedLocales` / `localeKeySuffix`；
  - admin-vben：`SupportedLanguagesType` / `SUPPORT_LANGUAGES` / 内置 `langs/<lang>/*.json` 补 5 语，`useSimpleLocale` 的 `getMessages` 未知语言回落 `zh-CN`（此前返回 `undefined` 会在切换时抛 TypeError）；
  - 语言菜单展示名为各语言母语名，除 简体中文/繁體中文/日本語/한국어 外均保持原文不翻译；
  - 开放外部语言注入（100% 向后兼容）：`SupportedLocale` / `SupportedLanguagesType` 放宽为 `BuiltinLocale | (string & {})`（保留内置 7 语补全，同时支持宿主传任意 BCP-47 代码如 `de-DE` / `pt-BR` / `ar-SA`）；新增 `LocaleOption`（含 `label` / `flag` / `dir` / 可选组件库语言包）与 `configureLocales` / `getConfiguredLocales`；`ThemeProvider` / `GeneralPanel` / `LocaleSwitcher` / `useLocale` / `setupI18n` 均支持外部传入 `locales` 并自动同步 `dir`（预留 RTL 支持）。

## 0.1.3

### Patch Changes

- Updated dependencies [[`7c6894a`](https://github.com/tx7do/go-wind-ui/commit/7c6894af580a7c563104504ad969a79b9a13b798)]:
  - @go-wind/admin-core@0.2.0

## 0.1.2

### Patch Changes

- Updated dependencies [[`bafe231`](https://github.com/tx7do/go-wind-ui/commit/bafe23119af2bd36f4518af3cc5cbcfd6bcbeb0c)]:
  - @go-wind/admin-core@0.1.1

## 0.1.1

### Patch Changes

- [`6d3db7c`](https://github.com/tx7do/go-wind-ui/commit/6d3db7cdeec2eadc0d8f607d2376f64487a47af5) Thanks [@tx7do](https://github.com/tx7do)! - core 命名空间文案数据搬除：登录/品牌/通知等 core._ 文案跟着视图走，全部由宿主自带（vue-element 宿主的 src/locales/{lang}/core.json 深合并覆盖），包内置数据清空——dist 实证包自身对 core._ 零字面引用，纯死数据。`coreLocaleModules` 导出与键结构保持兼容（每语言空对象），宿主导入不 break；新宿主需自带 core.json。

## 0.1.0

### Minor Changes

- Two new packages extracted from go-wind-admin's vue frontends:

  **@go-wind/admin-core** (framework-agnostic TS): axios transport as the single cross-repo truth — RequestClient (callback-injected auth, 401 refresh queue with stale-queue timeout guards), preset interceptors, captcha headers, pagination query (contains-rewrite / id-exemption / operator-suffix / tenant-cleanup rules), SSE client, storage manager, generic utils, and parameterized crypto (`encryptPassword(pw, key)` / `encryptPasswordEnvelope(pw, rsaPub)` — zero `import.meta.env` reads). vue-element's rest/sse is the truth source; vue-vben's vben-local interceptor branches (biz-401 double-detect, login-request exclusion, dual-spelling refresh URL) are dropped per the archived dead-code audit. 26 vitest cases cover pagination rules, the 401 refresh queue (timeout/empty-token-wakeup/re-auth deadlock guard), crypto round-trips, and utils.

  **@go-wind/admin-element** (Vue 3 + Element Plus binding layer): auth orchestration composables (useAuth / use-token-refresh) driven by an injectable `ElementAuthGateway` + `setAppRouter`, Pinia access/user stores with `initStores({ namespace })`, route factory (frontend/backend modes), preference manager with theme CSS-variable engine, i18n engine with host-injected `localesMap` (built-in core namespace, host wins on collision), access control, framework locales. Depends on @go-wind/admin-core.

  Also fixed en route: `mergeWithArrayOverride` in defu 6.x never replaced arrays (callback mutation ignored — now returns updates); duplicate weak `makeUpdateMask` (no id-suffix guard) converged onto the id-appending guard version; `formatLocaleDate` naming; `file-transfer`'s business `downloadFile` renamed `downloadMinioFile` to avoid the barrel clash with the generic downloader.

### Patch Changes

- Updated dependencies []:
  - @go-wind/admin-core@0.1.0
