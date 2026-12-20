/**
 * src/chatService.ts
 *
 * Demo 层接入逻辑（严格遵循分层边界）：
 * - Demo 直接初始化环信 5.x SDK，并通过 setupKit 交给 @emkit/react-native
 * - 所有对 server-demo 的 HTTP 请求均在 Demo 层完成，以 tokenProvider 回调提供给 kit
 */

import { ChatClient, ChatOptions } from 'react-native-chat-sdk';
import {
  BuiltinStackAdapter,
  createBuiltinAdapter,
  DataLayer,
  KitEngine,
} from '@emkit/react-native';
import {
  loginKit,
  logoutKit,
  setupKit,
} from '@emkit/react-native/sdk';
import { APP_SERVER_BASE, EASEMOB_APP_KEY } from './easemobConfig';

/** Demo 持有的全局 emkit 引擎实例 */
export const demoKit = new KitEngine();

let _initialized = false;
let _dataLayer: DataLayer | null = null;
let _adapter: BuiltinStackAdapter | null = null;

/** 向 server-demo 请求用户登录 token（若用户不存在则自动注册后再登录） */
export async function fetchTokenFromAppServer(
  username: string,
  password: string,
): Promise<{ appKey: string; token: string }> {
  const doLogin = () =>
    fetch(`${APP_SERVER_BASE}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

  let resp = await doLogin();
  if (resp.status === 401) {
    // 尝试自动注册该测试账号
    await fetch(`${APP_SERVER_BASE}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    resp = await doLogin();
  }
  if (!resp.ok) {
    throw new Error(`AppServer 登录失败（HTTP ${resp.status}）`);
  }
  return resp.json() as Promise<{ appKey: string; token: string }>;
}

/** 初始化环信 SDK 并接入 @emkit/react-native */
export async function initDemoKit(passwordProvider: () => string): Promise<{
  kit: KitEngine;
  dataLayer: DataLayer;
  adapter: BuiltinStackAdapter;
}> {
  if (_initialized && _dataLayer && _adapter) {
    return { kit: demoKit, dataLayer: _dataLayer, adapter: _adapter };
  }

  const client = ChatClient.getInstance();
  await client.init(
    ChatOptions.withAppKey({
      appKey: EASEMOB_APP_KEY,
      autoLoadConversations: true,
    }),
  );

  const dataLayer = setupKit(demoKit, client, {
    tokenProvider: async (userId: string) => {
      const res = await fetchTokenFromAppServer(userId, passwordProvider());
      return { token: res.token };
    },
  });

  const adapter = createBuiltinAdapter(demoKit, dataLayer);
  demoKit.navAdapter = adapter;
  _dataLayer = dataLayer;
  _adapter = adapter;
  _initialized = true;

  return { kit: demoKit, dataLayer, adapter };
}

/** 通过 emkit 登录 */
export async function demoLogin(userId: string): Promise<void> {
  await loginKit(demoKit, userId);
}

/** 通过 emkit 登出 */
export async function demoLogout(): Promise<void> {
  await logoutKit(demoKit);
}
