import { StyleSheet, Text, View } from 'react-native';

import { hasFirebaseConfig } from '../lib/config';

type Message = {
  id: string;
  sender: string;
  text: string;
};

const demoMessages: Message[] = [
  { id: '1', sender: 'Aman', text: 'I covered the cab fare. Add it to the trip.' },
  { id: '2', sender: 'You', text: 'Done. I split it across all four participants.' },
  { id: '3', sender: 'Maya', text: 'Great, sync it with Firebase chat later.' },
];

export function ChatScreen() {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Live trip chat</Text>
      <Text style={styles.body}>
        {hasFirebaseConfig
          ? 'Firebase is configured and ready for Realtime Database chat.'
          : 'Firebase is not configured yet, so this screen is showing demo messages.'}
      </Text>
      <View style={styles.messageList}>
        {demoMessages.map((message) => (
          <View key={message.id} style={styles.messageBubble}>
            <Text style={styles.sender}>{message.sender}</Text>
            <Text style={styles.messageText}>{message.text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    borderRadius: 24,
    padding: 20,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.16)',
  },
  title: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '800',
  },
  body: {
    color: '#cbd5e1',
    fontSize: 14,
    lineHeight: 20,
  },
  messageList: {
    gap: 10,
  },
  messageBubble: {
    padding: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(15, 118, 110, 0.18)',
  },
  sender: {
    color: '#5eead4',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  messageText: {
    color: '#f8fafc',
    fontSize: 15,
    lineHeight: 21,
  },
});
