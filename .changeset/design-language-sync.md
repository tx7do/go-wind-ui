---
'@go-wind/admin-react': patch
'@go-wind/admin-vben': patch
---

fix(theme): align light-mode tokens, OKLCH semantic text colors, CJK font stack and reduced-motion rules with design-language 2026-12-08

- `@go-wind/admin-react`: update `LIGHT_PALETTE` `bgLayout` (`#F1F3F6` → `#F7F9FC`) and `borderCard` (`#E4E4E7` → `#E5EAF2`).
- `@go-wind/admin-vben`: add CJK font fallbacks to `--font-family`, update `--background-deep` (`#F7F9FC`) and `--border` (`#E5EAF2`), upgrade `--gowind-{primary,success,warning,danger}-text` to OKLCH high-purity deep-anchor `color-mix`, and add `@media (prefers-reduced-motion: reduce)` in `transition.css`.
