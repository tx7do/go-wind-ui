# @go-wind/admin-react

## 0.3.3

### Patch Changes

- [`850a61c`](https://github.com/tx7do/go-wind-ui/commit/850a61c3372b8504e897b48b3752a6f429f7bf7c) Thanks [@tx7do](https://github.com/tx7do)! - fix(theme): align dark-mode floating popover surface from charcoal `#1C2128` to cool slate `#161F30`

  - `@go-wind/admin-react`: update `DARK_PALETTE.bgElevated`, `darkThemeTokens.colorBgElevated`, and `Menu.darkPopupBg` to `#161F30`.
  - `@go-wind/admin-vben`: update dark `--popover` token to `219.23deg 37.14% 13.73%` (`#161F30`).
  - `@go-wind/editor-react`: update dark `--tte-bg-secondary`, `--tte-toolbar-bg`, and `--tte-statusbar-bg` to `#161f30`.

- [`f9698da`](https://github.com/tx7do/go-wind-ui/commit/f9698daa1670d447ea508bcc2ff2ba07d8f9109f) Thanks [@tx7do](https://github.com/tx7do)! - fix(theme): align light-mode tokens, OKLCH semantic text colors, CJK font stack and reduced-motion rules with design-language 2026-12-08

  - `@go-wind/admin-react`: update `LIGHT_PALETTE` `bgLayout` (`#F1F3F6` → `#F7F9FC`) and `borderCard` (`#E4E4E7` → `#E5EAF2`).
  - `@go-wind/admin-vben`: add CJK font fallbacks to `--font-family`, update `--background-deep` (`#F7F9FC`) and `--border` (`#E5EAF2`), upgrade `--gowind-{primary,success,warning,danger}-text` to OKLCH high-purity deep-anchor `color-mix`, and add `@media (prefers-reduced-motion: reduce)` in `transition.css`.

## 0.3.2

### Patch Changes

- [`4a46350`](https://github.com/tx7do/go-wind-ui/commit/4a463504c57356e0d29688f2428064c1d1695975) Thanks [@tx7do](https://github.com/tx7do)! - 偏好面板/主题两修：①useThemeConfig 亮色态此前只暗色叠加 darkThemeTokens、亮色不叠加 lightThemeTokens，内层 ConfigProvider 场景亮色回落到 antd 默认 token，与全局 ThemeProvider 观感漂移——亮色同样叠加 lightThemeTokens 对齐；②LayoutPanel 样式收敛（去掉冗余覆盖，跟随 token 体系）。

- [`4a46350`](https://github.com/tx7do/go-wind-ui/commit/4a463504c57356e0d29688f2428064c1d1695975) Thanks [@tx7do](https://github.com/tx7do)! - useProTableScrollY 高度写入改双路径：同步执行 + rAF 复算一次。此前只有 rAF 一条路——嵌入式浏览器（IAB webview）/后台标签的 renderer 会被 Chromium 冻结（rAF 与 ResizeObserver 停发，webview hardening b99c0be1 同源问题），表格高度写入永不执行，列表永远缩在 scroll.y 初始 100px（"列表不撑满"复发根因；2026-12-06 冻结态实测：visibility=visible 但 rAF 零触发，同步写入立即生效）。ListTable 内置撑满接管同样受益。

## 0.3.1

### Patch Changes

- [`3ede6ce`](https://github.com/tx7do/go-wind-ui/commit/3ede6ce697c31dc871f7071dcf82ebd9b76c7dd8) Thanks [@tx7do](https://github.com/tx7do)! - 存储键命名空间隔离：persist 键（app-preferences / user-storage / auth-storage）改为经 `persistKey()` 生成——宿主在 index.html 内联脚本（模块脚本执行前）注入 `document.documentElement.dataset.gowindStorageNs` 即为键加 `<ns>:` 前缀，隔离同一 origin:port 上不同应用的存储污染；未注入时保持裸键（存量部署兼容），新键缺值时对旧裸键做一次性迁移并删除。导出 `persistKey` / `getStorageNamespace` 供宿主自己的 store 复用（如 app-tabs / lock-storage）。登出/强制登出的 localStorage 清理同步改用命名空间键。

## 0.3.0

### Minor Changes

- Add the list export trio extracted from go-wind-admin: **TableExportButton** (CSV/XLSX dropdown, client-side paginated aggregation capped at maxRows, optional server-side full export anchor), the underlying **exportTableData** engine (`exportAuditLogs` moved verbatim, RFC 4180 CSV + ExcelJS XLSX + download helpers), and **serverExportFile** (Bearer-authenticated `:export` anchor fetch — its `import.meta.env.VITE_API_URL` read is replaced by the new `configureAdminRuntime({ apiBaseUrl })` runtime injection). ExcelJS added as a dependency. Six new tests cover multi-page aggregation (BOM/RFC 4180 quoting/ProTable param stripping/maxRows truncation) and the server anchor (URL build, Bearer header, non-2xx error).

## 0.2.0

### Minor Changes

- Add config-driven list base component and generic hooks extracted from go-wind-admin: **ListTable** (ProTable wrapper with column-resize / skeleton / scroll-fill, ships its own css), generic hooks (**useClipboard**, **useKeyStroke**, **usePageFullscreen**, **useEcharts**, **useWatermark**), and the **TABLE** defaults constant. Also adds a Vitest suite (jsdom) covering PaginationQuery query rules, auth store flows via mock AuthGateway, i18n init with merged resources, utils, and a ListTable render smoke test — wired into CI.

## 0.1.0

### Minor Changes

- [`c41c52a`](https://github.com/tx7do/go-wind-ui/commit/c41c52ae9bebf4b47439689dd51b6642d4e44db7) Thanks [@tx7do](https://github.com/tx7do)! - Initial release: React 19 admin shell mechanisms extracted from go-wind-admin — axios transport (token rotation / captcha headers / pagination utils), SSE client, auth store with injectable AuthGateway, route factory (frontend/backend access modes), access control, i18n engine (host-injected resources + built-in framework namespaces), theme/preferences, query client, generic hooks & utils.
