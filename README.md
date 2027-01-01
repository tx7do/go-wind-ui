<div align="center">

# GoWind UI

**Framework-generic admin UI building blocks of the GoWind ecosystem — Vue 3 / React 19 packages that never bind to a backend convention**

[![License](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Vue](https://img.shields.io/badge/Vue-3.x-4FC08D?logo=vuedotjs)](https://vuejs.org/)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?logo=react)](https://react.dev/)
[![Last Commit](https://img.shields.io/github/last-commit/tx7do/go-wind-ui?style=flat-square)](https://github.com/tx7do/go-wind-ui/commits/main)
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-brightgreen?style=flat-square)](https://makeapullrequest.com)

</div>

Framework-generic admin UI building blocks from the [GoWind](https://github.com/tx7do/go-wind-admin) ecosystem — components that only depend on Vue / Element Plus / vxe-table, never on any particular backend convention.

| Package | Description | Status |
|---------|-------------|--------|
| [`@go-wind/element-pro`](./packages/element-pro) | Config-driven CRUD pages for Vue 3 + Element Plus + vxe-table: search bar, toolbar, dual-engine table, pagination, form modal, full-page orchestration | v0.1 |
| [`@go-wind/editor-vue`](./packages/editor-vue) | Vue 3 editor suite: Tiptap rich text, Monaco code, JSON, Markdown, plain text | v0.1 |
| [`@go-wind/editor-react`](./packages/editor-react) | React 19 editor suite: same five editors, antd-based modals | v0.1 |
| [`@go-wind/locale`](./packages/locale) | Tiny reactive i18n store factory shared by the packages above | v0.1 |
| [`@go-wind/bi-core`](./packages/bi-core) | Framework-agnostic BI kernel: serializable dashboard schema, ECharts engine registry, designer state machine | v0.1 |
| [`@go-wind/bi-vue`](./packages/bi-vue) | Vue 3 BI dashboard renderer + designer canvas (drag/resize grid, undo/redo, schema import/export) | v0.1 |
| [`@go-wind/bi-react`](./packages/bi-react) | React 19 BI dashboard renderer + designer bridge (same schema, same layout math) | v0.1 |
| [`@go-wind/bi-engine-s2`](./packages/bi-engine-s2) | AntV S2 pivot-table engine adapter (optional, tree-shakeable) | v0.1 |
| [`@go-wind/bi-engine-g6`](./packages/bi-engine-g6) | AntV G6 relation-graph engine adapter (optional, tree-shakeable) | v0.1 |
| [`@go-wind/widgets-vue`](./packages/widgets-vue) | Admin shell widgets for Vue 3: notification bell, Ctrl+K command palette, theme switch, language select | v0.1 |
| [`@go-wind/chat-vue`](./packages/chat-vue) | AI streaming chat UI for Vue 3 (markdown, typing, stop; transport injected) | v0.1 |
| [`@go-wind/chat-react`](./packages/chat-react) | React 19 mirror of chat-vue | v0.1 |
| [`@go-wind/admin-react`](./packages/admin-react) | React 19 admin shell mechanisms: transport (token rotation/captcha), SSE, auth store (injectable AuthGateway), route factory (frontend/backend modes), access control, i18n engine, theme/preferences | v0.1 |
| [`@go-wind/admin-core`](./packages/admin-core) | Framework-agnostic admin mechanism layer: axios transport (401 refresh queue), SSE, storage, pagination rules, parameterized crypto, generic utils — shared truth for admin-react/admin-element/any host | v0.1 |
| [`@go-wind/admin-element`](./packages/admin-element) | Element Plus binding layer: auth orchestration (injectable gateway + app router), Pinia access/user stores, route factory (frontend/backend modes), preferences/theme engine, i18n engine (host-injected locales) | v0.1 |
| [`@go-wind/admin-vben`](./packages/admin-vben) | Vben 5 derived shell framework (source-form package): preferences/theme engine, Pinia stores, i18n engine, access control, form/popup/layout UI kits — layered extraction, business hot zones stay host-side | v0.1 |

## Why

`antd` has ProComponents; Element Plus has no authoritative equivalent. This repo distills the Pro component suite battle-tested across 30+ admin pages (and synced to a dozen downstream projects) into a standalone library:

- **One config object = one full CRUD page** (Level 1), with escape hatches down to atomic components (Level 4)
- **Zero backend coupling** — list/delete/submit are injected action functions; pagination param names, request wrapping and response shapes are your adapter's business
- **Dual table engine** — vxe-table (default) or el-table, one API
- **Built-in zh-CN / en-US** locale packs (no vue-i18n dependency), injectable `hasAccess` permission checking, skeleton screen, column settings with drag order, client-side CSV/XLSX export-all, Excel batch import, form drawer close guard
- Full TypeScript types, ESM + UMD builds, tree-shakable

## Host integration notes (Vite)

`@go-wind/editor-*` bundles Monaco `?worker` imports that Vite's dependency optimizer cannot process, so the host must exclude it via `optimizeDeps.exclude`. Transitive dependencies of the excluded subtree are then no longer pre-bundled either, and a few of them are bare CJS — browsers will report `does not provide an export named ...`. Explicitly include them in pre-bundling:

```ts
// vite.config.ts
optimizeDeps: {
  exclude: ['@go-wind/editor-react'], // Use '@go-wind/editor-vue' for Vue hosts
  include: [
    // @tiptap/react -> use-sync-external-store/shim (CJS named exports)
    'use-sync-external-store/shim',
    'use-sync-external-store/shim/index.js',
    'use-sync-external-store/shim/with-selector',
    'use-sync-external-store/shim/with-selector.js',
    // lowlight -> highlight.js/lib/* (es/*.js only re-exports the CJS impl in lib/*.js)
    'lowlight',
    'highlight.js',
    'highlight.js/lib/core',
    // Vue hosts only: json-editor-vue's ESM build imports json-source-map (pure CJS)
    'json-editor-vue',
    'json-source-map',
  ],
},
```

`@go-wind/bi-*` has no such constraints and can be consumed normally.

## Publish

Versioning and publishing use changesets (automated via CI, see `.github/workflows/release.yml`):

```bash
npx changeset                 # Describe changes (patch/minor/major + package list)
# After push, the Release workflow opens a Version PR; merging it publishes to npmjs.org
```

One-time setup: create the **go-wind** org on npmjs.org (free for public packages), and add `NPM_TOKEN` (npmjs → Access Tokens → Automation) under repository Settings → Secrets.

## Develop

```bash
# node >= 20.19
npx pnpm install
npx pnpm dev          # vue playground at http://localhost:15898
npx pnpm dev:react    # react playground at http://localhost:15897
npx pnpm build        # build all packages
npx pnpm typecheck    # vue-tsc across packages
```

## Roadmap

- [x] `element-pro` — extracted from go-wind-admin's vue-element Pro suite
- [x] `editor-vue` / `editor-react` — Tiptap rich text, Monaco code, JSON, Markdown, plain text (theme-aware, injectable upload)
- [x] `bi-core` / `bi-vue` / `bi-react` — config-driven BI dashboards: designer with aggregation/multi-measure/sort/filters, drill-down, cross-chart linkage, collision layout, undo/redo, schema import/export, templates; optional AntV adapters (S2 pivot, G6 graph); AI hooks (NL-to-schema bridge)
- [ ] `bi-engine-l7` — geo maps (blocked: requires map-service credentials to verify)

## License

[MIT](./LICENSE)
