# 变更日志（CHANGELOG）

本文件记录 `rn-demo` 的版本演进与重要改动。

## [0.2.0] - 2026-12-20

- **修改人**：dujiepeng
- **修改时间**：2026-12-20
- **修改版本**：`0.2.0`
- **修改内容**：
  1. **标准登录 / 注册页（`src/LoginScreen.tsx`，对齐设计稿 `01` & `01b`）**：
     - 翡翠绿品牌标「环」+「登录 | 注册」分段切换 + 用户名 + 密码（带显示/隐藏切换）+ 保持登录状态勾选框；
     - 注册模式支持确认密码校验与选填昵称，实现「注册并登录」一键闭环（对接 `server-demo` `/api/register`、`/api/login` 与 `PATCH /api/me`）。
  2. **三 Tab 主框架与「我的」页（`App.tsx` / `src/MineScreen.tsx`）**：
     - 升级底部导航为「消息」「通讯录」「我的」三 Tab（翡翠绿选中态 + 实时未读红点与好友申请红点）；
     - 新增「我的」页，展示头像/昵称/ID/个人签名，支持编辑昵称与个人签名（对接 `GET/PATCH /api/me`）以及带二次确认弹窗的退出登录。
  3. **真模糊搜索与全流程接入（`src/chatService.ts`）**：
     - 通过 `demoKit.override(Ops.contactSearchUser, ...)` 对接 `server-demo` `/api/users/search` 真模糊搜索；
     - 接通 `AddContactPage`、`CreateGroupPage`、`UserProfilePage`、`GroupDetailPage` 与危险操作二次确认交互。

## [0.1.0] - 2026-12-20

- **修改人**：RN 端主程
- **修改内容**：
  1. 通过本地路径依赖 `file:../easemob-uikit-rn5.x` 集成 `@emkit/react-native` 0.1.0。
  2. 在 `src/chatService.ts` 对接 `server-demo` 登录/自动注册获取 token，严格按分层边界在 Demo 层初始化环信 5.x SDK 并通过 `setupKit` / `loginKit` 注入 `@emkit/react-native`。
  3. 在 `App.tsx` 接入 `EmkitStackHost`、`ConversationListPage`、`ContactListPage`、`ChatPage` 等一期核心页面，并监听 `feature.unavailable` 事件统一提示“下期见”。
  4. 新增 `tsconfig.json` 与 `typecheck` 脚本，验证 TypeScript 检查通过。
