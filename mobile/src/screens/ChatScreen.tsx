import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, FlatList } from 'react-native';
import { ref, onValue, push } from 'firebase/database';
import { getRealtimeDatabase } from '../lib/firebase';
import { hasFirebaseConfig } from '../lib/config';

type Message = {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
};

export function ChatScreen({ route }: any) {
  // In a real app, tripId comes from route params when navigating from Browse or Post screen
  const tripId = route?.params?.tripId || 'global_test_trip';
  const currentUser = route?.params?.currentUser || { displayName: 'Guest' };

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const db = getRealtimeDatabase();

  useEffect(() => {
    if (!hasFirebaseConfig || !db) {
      // Mock data if no firebase config
      setMessages([
        { id: '1', sender: 'Aman', text: 'I covered the cab fare. Add it to the trip.', timestamp: Date.now() },
        { id: '2', sender: 'You', text: 'Done. I split it across all four participants.', timestamp: Date.now() },
      ]);
      return;
    }

    const chatRef = ref(db, `chats/${tripId}`);
    const unsubscribe = onValue(chatRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const parsedMessages = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        parsedMessages.sort((a, b) => a.timestamp - b.timestamp);
        setMessages(parsedMessages);
      } else {
        setMessages([]);
      }
    });

    return () => unsubscribe();
  }, [db, tripId]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    if (!hasFirebaseConfig || !db) {
      const newMsg = { id: String(Date.now()), sender: currentUser.displayName, text: inputText, timestamp: Date.now() };
      setMessages([...messages, newMsg]);
      setInputText('');
      return;
    }

    const chatRef = ref(db, `chats/${tripId}`);
    push(chatRef, {
      sender: currentUser.displayName,
      text: inputText,
      timestamp: Date.now(),
    });
    setInputText('');
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Trip Chat</Text>
      <Text style={styles.body}>
        {hasFirebaseConfig
          ? 'Connected to Firebase Realtime Database.'
          : 'Firebase missing config. Using mock chat.'}
      </Text>
      
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        style={styles.messageList}
        contentContainerStyle={{ paddingVertical: 10, gap: 10 }}
        renderItem={({ item }) => (
          <View style={[styles.messageBubble, item.sender === currentUser.displayName && styles.myBubble]}>
            <Text style={styles.sender}>{item.sender}</Text>
            <Text style={styles.messageText}>{item.text}</Text>
          </View>
        )}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor="#94a3b8"
          value={inputText}
          onChangeText={setInputText}
        />
        <Pressable style={styles.sendBtn} onPress={handleSend}>
          <Text style={styles.sendBtnText}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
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
    flex: 1,
  },
  messageBubble: {
    padding: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(15, 118, 110, 0.18)',
    alignSelf: 'flex-start',
    maxWidth: '85%',
  },
  myBubble: {
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    alignSelf: 'flex-end',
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
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#1e293b',
    color: '#fff',
    padding: 12,
    borderRadius: 999,
  },
  sendBtn: {
    backgroundColor: '#38bdf8',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  sendBtnText: {
    color: '#082f49',
    fontWeight: '800',
  },
});
