---
'@go-wind/admin-react': patch
---

偏好面板/主题两修：①useThemeConfig 亮色态此前只暗色叠加 darkThemeTokens、亮色不叠加 lightThemeTokens，内层 ConfigProvider 场景亮色回落到 antd 默认 token，与全局 ThemeProvider 观感漂移——亮色同样叠加 lightThemeTokens 对齐；②LayoutPanel 样式收敛（去掉冗余覆盖，跟随 token 体系）。
