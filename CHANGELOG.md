# 变更日志（CHANGELOG）

本文件记录 `rn-demo` 的版本演进与重要改动。

## [0.1.0] - 2026-12-20

- **修改人**：RN 端主程
- **修改内容**：
  1. 通过本地路径依赖 `file:../easemob-uikit-rn5.x` 集成 `@emkit/react-native` 0.1.0。
  2. 在 `src/chatService.ts` 对接 `server-demo` 登录/自动注册获取 token，严格按分层边界在 Demo 层初始化环信 5.x SDK 并通过 `setupKit` / `loginKit` 注入 `@emkit/react-native`。
  3. 在 `App.tsx` 接入 `EmkitStackHost`、`ConversationListPage`、`ContactListPage`、`ChatPage` 等一期核心页面，并监听 `feature.unavailable` 事件统一提示“下期见”。
  4. 新增 `tsconfig.json` 与 `typecheck` 脚本，验证 TypeScript 检查通过。
