---
'@go-wind/admin-vben': patch
---

antdv Table 视觉对齐 vxe-grid：表头高 40px / 13px / 700 / vxe header 文字与底色、去掉表头竖分隔线，数据行 40px / 13px、底部 1px 分隔线、hover 底色均取 vxe 主题变量（缺失时回落 `--accent`/`--border`/`--muted-foreground`），Drawer 内 teleport 到 body 的表格同样生效。此前抽屉（凭证模板、手工凭证、批量核销等）里的 a-table 与主列表 VxeGrid 表头/行高/分隔线观感不一致。
