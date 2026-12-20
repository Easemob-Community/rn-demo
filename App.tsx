/**
 * App.tsx — 环信 UIKit 5.x React Native Demo
 *
 * 作为真实集成方展示如何通过少量配置接入 @emkit/react-native：
 * - 登录页对接本地 server-demo 获取 token
 * - 登录后展示会话列表与通讯录 Tab，点击会话进入 ChatPage
 * - 监听 feature.unavailable 事件，对后续期功能统一提示“下期见”
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BuiltinStackAdapter,
  ChatPage,
  ContactListPage,
  ConversationListPage,
  ConversationType,
  DataLayer,
  EmkitStackHost,
  EventNames,
  Intents,
  Ops,
  PageIds,
} from '@emkit/react-native';
import {
  demoKit,
  demoLogin,
  demoLogout,
  initDemoKit,
} from './src/chatService';

type ActiveChat = {
  conversationId: string;
  type: ConversationType;
};

export default function App(): React.ReactElement {
  const [ready, setReady] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<string | null>(null);
  const [username, setUsername] = useState('emkit_rn_a');
  const [password, setPassword] = useState('emkit-e2e-pass');
  const [activeTab, setActiveTab] = useState<'conversations' | 'contacts'>('conversations');
  const [activeChat, setActiveChat] = useState<ActiveChat | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const dataLayerRef = useRef<DataLayer | null>(null);
  const adapterRef = useRef<BuiltinStackAdapter | null>(null);
  const passwordRef = useRef(password);
  passwordRef.current = password;

  useEffect(() => {
    let unsubUnavailable: (() => void) | undefined;

    void initDemoKit(() => passwordRef.current)
      .then(({ dataLayer, adapter }) => {
        dataLayerRef.current = dataLayer;
        adapterRef.current = adapter;

        // 后续期入口被点击时，宿主统一提示“下期见”
        unsubUnavailable = demoKit.onKitEvent(EventNames.featureUnavailable, (payload) => {
          const p = payload as { feature?: string };
          Alert.alert('下期见', `功能「${p.feature ?? ''}」暂未开放，敬请期待。`);
        });

        // 绑定默认页面意图
        demoKit.intents.bind(Intents.conversationTap, (payload) => {
          setActiveChat({ conversationId: payload.conversationId, type: payload.type });
        });
        demoKit.intents.bind(Intents.contactListRequestsTap, () => {
          void demoKit.presentPage(PageIds.contactRequestList, {}, `req-${Date.now()}`);
        });
        demoKit.intents.bind(Intents.contactListGroupsTap, () => {
          void demoKit.presentPage(PageIds.groupList, {}, `grp-${Date.now()}`);
        });

        setReady(true);
      })
      .catch((err) => {
        setErrorMsg(String(err));
      });

    return () => {
      unsubUnavailable?.();
    };
  }, []);

  const handleLogin = async () => {
    setErrorMsg(null);
    try {
      await demoLogin(username.trim());
      await demoKit.run(Ops.conversationLoadList, {});
      await demoKit.run(Ops.contactLoadList, undefined as unknown as void);
      await demoKit.run(Ops.groupLoadJoined, {});
      setLoggedInUser(username.trim());
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : String(e));
    }
  };

  const handleLogout = async () => {
    await demoLogout().catch(() => {});
    setActiveChat(null);
    setLoggedInUser(null);
  };

  if (!ready || !dataLayerRef.current || !adapterRef.current) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.title}>环信 UIKit 5.x RN Demo</Text>
        <Text style={styles.sub}>{errorMsg ?? '正在初始化 SDK…'}</Text>
      </SafeAreaView>
    );
  }

  if (!loggedInUser) {
    return (
      <SafeAreaView style={styles.loginBox}>
        <Text style={styles.title}>环信 UIKit 5.x RN Demo</Text>
        <Text style={styles.sub}>一期正式版 · 单聊 / 群聊 / 会话 / 通讯录</Text>

        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="用户 ID"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="密码"
          secureTextEntry
        />
        {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}

        <TouchableOpacity style={styles.primaryBtn} onPress={() => void handleLogin()}>
          <Text style={styles.primaryBtnText}>登录</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const dataLayer = dataLayerRef.current;
  const adapter = adapterRef.current;

  return (
    <SafeAreaView style={styles.container}>
      <EmkitStackHost kit={demoKit} adapter={adapter}>
        {activeChat ? (
          <ChatPage
            kit={demoKit}
            dataLayer={dataLayer}
            conversationId={activeChat.conversationId}
            conversationType={activeChat.type}
            onBack={() => setActiveChat(null)}
          />
        ) : (
          <View style={styles.container}>
            <View style={styles.content}>
              {activeTab === 'conversations' ? (
                <ConversationListPage kit={demoKit} dataLayer={dataLayer} />
              ) : (
                <ContactListPage kit={demoKit} dataLayer={dataLayer} />
              )}
            </View>

            <View style={styles.tabBar}>
              <TouchableOpacity
                style={styles.tabItem}
                onPress={() => setActiveTab('conversations')}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === 'conversations' && styles.tabTextActive,
                  ]}
                >
                  会话
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.tabItem}
                onPress={() => setActiveTab('contacts')}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === 'contacts' && styles.tabTextActive,
                  ]}
                >
                  通讯录
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tabItem} onPress={() => void handleLogout()}>
                <Text style={styles.logoutText}>退出 ({loggedInUser})</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </EmkitStackHost>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loginBox: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#FFFFFF' },
  title: { fontSize: 22, fontWeight: '700', color: '#1A1A1A', textAlign: 'center' },
  sub: { fontSize: 13, color: '#7A8089', textAlign: 'center', marginTop: 6, marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: '#E0E2E6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 12,
  },
  error: { color: '#FF4D4F', fontSize: 13, marginBottom: 12 },
  primaryBtn: {
    backgroundColor: '#1677FF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#E8E9EC',
    backgroundColor: '#FFFFFF',
  },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  tabText: { fontSize: 14, color: '#7A8089' },
  tabTextActive: { color: '#1677FF', fontWeight: '700' },
  logoutText: { fontSize: 12, color: '#FF4D4F' },
});
