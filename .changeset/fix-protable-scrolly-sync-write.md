---
'@go-wind/admin-react': patch
---

useProTableScrollY 高度写入改双路径：同步执行 + rAF 复算一次。此前只有 rAF 一条路——嵌入式浏览器（IAB webview）/后台标签的 renderer 会被 Chromium 冻结（rAF 与 ResizeObserver 停发，webview hardening b99c0be1 同源问题），表格高度写入永不执行，列表永远缩在 scroll.y 初始 100px（"列表不撑满"复发根因；2026-12-06 冻结态实测：visibility=visible 但 rAF 零触发，同步写入立即生效）。ListTable 内置撑满接管同样受益。
