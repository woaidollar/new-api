# NewAPI 变更交接

更新日期 2026-12-19

本会话与「改为登录注册弹窗并保持缩放可见」使用同一份 NewAPI 源码。

- 源码目录 `/Users/luomin/Documents/Codex/2026-11-27/wo/work/new-api-source`
- 分支 `main`
- 基线 `f112416`
- 保留现有未提交改动。继续前检查 git status 和 git diff，避免覆盖已有工作。
- 本目录名包含 sub2api；上述变更属于 NewAPI。sub2api 源码独立存放，尚未合并两个代码仓库。

## 最近完成的登录弹窗

- 公共导航显示登录/注册，桌面与窄屏均保留入口。
- 使用现有 Dialog，背景模糊，支持登录注册切换和 Esc 关闭。
- 复用原有认证表单、注册开关及会话检查。注册成功后在弹窗内返回登录。
- 修改 `web/src/components/layout/components/public-header.tsx`、`web/src/features/auth/sign-up/components/sign-up-form.tsx`、`web/src/styles/auth-shell.css`。
- 新增 `web/src/features/auth/components/auth-dialog.tsx`、`web/src/components/layout/__tests__/public-auth.test.tsx`。
- 验证通过类型检查、涉及文件 lint、格式检查、生产构建，14 个测试文件共 102 项通过。浏览器验证 320 至 1440px 的入口和弹窗。
- 之前运行的工作台布局测试有 8 项失败，日志提示缺少 SearchProvider，未修复。未使用真实账号提交登录或注册。

## 当前完整工作区文件清单

以下为生成时的 Git 状态。M 表示已修改，?? 表示未跟踪。其他修改包含此前会话的工作。screenlog.0 为临时日志。

```text
M web/src/components/layout/components/public-header.tsx
 M web/src/features/auth/sign-up/components/sign-up-form.tsx
 M web/src/features/keys/components/api-key-group-cell.tsx
 M web/src/features/keys/components/api-keys-columns.tsx
 M web/src/features/keys/components/api-keys-mutate-drawer.tsx
 M web/src/features/keys/components/api-keys-table.tsx
 M web/src/features/keys/components/data-table-row-actions.tsx
 M web/src/features/keys/components/dialogs/cc-switch-dialog.tsx
 M web/src/features/profile/components/sidebar-modules-card.tsx
 M web/src/features/profile/components/tabs/notification-tab.tsx
 M web/src/features/security/components/privacy-card.tsx
 M web/src/features/system-settings/components/settings-form-layout.tsx
 M web/src/features/wallet/components/recharge-form-card.tsx
 M web/src/features/wallet/components/subscription-plans-card.tsx
 M web/src/features/wallet/index.tsx
 M web/src/styles/auth-shell.css
 M web/src/styles/workspace-shell.css
?? CODEX_HANDOFF.md
?? screenlog.0
?? web/src/components/layout/__tests__/public-auth.test.tsx
?? web/src/components/ui/labelled-switch.tsx
?? web/src/features/auth/components/auth-dialog.tsx
?? web/src/features/keys/components/api-key-status-switch.tsx
```

详细内容以仓库中的 git diff 和新增文件为准。仓库原有 CODEX_HANDOFF.md 保留历史交接。
