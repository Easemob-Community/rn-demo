import {
  ChatClient,
  ChatOptions,
  ChatMessage,
  ChatMessageChatType,
} from 'react-native-chat-sdk';
import {EASEMOB_APP_KEY} from './easemobConfig';

export const initSDK = () => {
  ChatClient.getInstance().init(
    ChatOptions.withAppKey({appKey: EASEMOB_APP_KEY}),
  );
};

export const login = (userId: string, token: string) =>
  ChatClient.getInstance().loginWithToken(userId, token);

export const sendMessage = (
  to: string,
  content: string,
  chatType: ChatMessageChatType,
) => {
  const msg = ChatMessage.createTextMessage(to, content, chatType);
  return ChatClient.getInstance().chatManager.sendMessage(msg, {
    onSuccess: () => console.log('sent'),
    onError: e => console.error(e),
  });
};
