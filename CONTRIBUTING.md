# 贡献指南

感谢关注 go-wind-ui！提交 PR 前请花两分钟读完本页。

## 行为准则

参与本项目即代表你同意遵守[行为准则](./.github/CODE_OF_CONDUCT.md)。请在讨论、Issue 与 PR 中保持友善与专业。

## 仓库结构

pnpm 单仓多包：`packages/` 下是 16 个 `@go-wind/*` 包，`playground/`（Vue）与 `playground-react/` 是本地联调宿主。这些包只依赖 Vue / Element Plus / vxe-table（或 React / antd），**不绑定任何后端约定**——列表 / 删除 / 提交等动作函数由宿主注入，分页参数名、请求包裹与响应形状都是宿主适配器的事。新增能力时不要把某个后端的接口约定写进包里。

## 本地验证

```bash
npx pnpm install                                              # 只用 pnpm（packageManager 已钉版本）
npx pnpm -r typecheck && npx pnpm -r test && npx pnpm build   # 与 CI 同口径
npx pnpm dev        # Vue playground: http://localhost:15898
npx pnpm dev:react  # React playground: http://localhost:15897
```

CI 还会装 Chromium 跑冒烟（`npx pnpm smoke --preview`）。依赖的外部包需要打补丁时用 `pnpm patch`，补丁文件放 `patches/`，并随 `package.json` 里的补丁配置一并提交。

## 版本与 CHANGELOG

版本与发布走 [changesets](https://github.com/changesets/changesets)：

- **改了 `packages/*` 里任何包的对外行为，都必须附一个 changeset**：`npx pnpm changeset`，选 patch / minor / major 并写清变更。缺了它，Release 工作流不会给对应包发版。
- 各包目录下的 `CHANGELOG.md` 由 changesets 在发版时**自动生成，不要手改**；仓库根不设汇总 CHANGELOG，历史看各包的 `CHANGELOG.md` 或 [Releases](https://github.com/tx7do/go-wind-ui/releases)。
- push 后 Release 工作流会开一个 Version PR，合入即自动发布到 npm。

## 提交规范

采用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)：`<type>(<scope>): <subject>`，`scope` 用包名（如 `fix(admin-core): ...`）。标题中英文均可，结尾不加句号。

## 提交 Pull Request

1. 基于最新的 `main` 创建特性分支，不要直接在 `main` 上开发
2. 涉及包的对外行为时，PR 里带上对应的 changeset 文件
3. 改了 `@go-wind/editor-*` 的 worker 导入或依赖形态时，同步更新 README 的「Host integration notes (Vite)」——宿主的 `optimizeDeps` 配置依赖它
4. 一个 PR 只解决一个问题，便于评审与回退

## 报告问题

提 Issue 请附：包名与版本、宿主框架及版本（Vue / React、Vite）、最小复现（最好是最小仓库）。**安全漏洞请按 [SECURITY.md](./SECURITY.md) 私下上报，勿开公开 Issue。**
