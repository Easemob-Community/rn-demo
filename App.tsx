import React, {useEffect} from 'react';
import {SafeAreaView, StyleSheet, Text, View} from 'react-native';
import {ChatMessageChatType} from 'react-native-chat-sdk';
import {initSDK} from './src/chatService';

export default function App() {
  useEffect(() => {
    initSDK();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>环信 UIKit RN Demo</Text>
        <Text style={styles.subtitle}>单聊 · 群聊 · 聊天室</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  header: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  title: {fontSize: 22, fontWeight: '700', color: '#1a1a1a'},
  subtitle: {fontSize: 14, color: '#888', marginTop: 8},
});
