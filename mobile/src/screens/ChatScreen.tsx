import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { ref, onValue, push } from 'firebase/database';
import { getRealtimeDatabase } from '../lib/firebase';
import { hasFirebaseConfig } from '../lib/config';
import { UserProfile } from '../lib/api';

type Message = {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
};

interface ChatScreenProps {
  route?: any;
  currentUser?: UserProfile | null;
}

export function ChatScreen({ route, currentUser }: ChatScreenProps) {
  const tripId = route?.params?.tripId || 'trip_1_airport';
  const user = currentUser || { displayName: 'Parth' };
  const flatListRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'Aarav Sharma',
      text: 'Hey everyone! I just booked an Uber XL from MIT-WPU Kothrud gate for the morning flight.',
      timestamp: Date.now() - 1000 * 60 * 25,
    },
    {
      id: '2',
      sender: 'Sneha Patil',
      text: 'Awesome! I will be at the gate by 5:25 AM sharp. I have 1 small trolley bag.',
      timestamp: Date.now() - 1000 * 60 * 18,
    },
    {
      id: '3',
      sender: user.displayName,
      text: 'Perfect! Total fare is around ₹850, so roughly ₹280 each. I can Google Pay after we reach.',
      timestamp: Date.now() - 1000 * 60 * 10,
    },
    {
      id: '4',
      sender: 'Aarav Sharma',
      text: 'Sounds great. See you guys at the campus main gate!',
      timestamp: Date.now() - 1000 * 60 * 3,
    },
  ]);

  const [inputText, setInputText] = useState('');
  const db = getRealtimeDatabase();

  useEffect(() => {
    if (!hasFirebaseConfig || !db) return;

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
      }
    });

    return () => unsubscribe();
  }, [db, tripId]);

  const handleSend = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const newMsg: Message = {
      id: String(Date.now()),
      sender: user.displayName,
      text: text.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');

    if (hasFirebaseConfig && db) {
      const chatRef = ref(db, `chats/${tripId}`);
      push(chatRef, {
        sender: user.displayName,
        text: text.trim(),
        timestamp: Date.now(),
      });
    }

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const quickChips = [
    'I am at the gate 📍',
    'Cab arriving in 5 mins 🚕',
    'Fare split sent 💸',
    'Ready! 👍',
  ];

  const formatTime = (ts: number) => {
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top Trip Context Header */}
      <View style={styles.topContextCard}>
        <View style={styles.contextLeft}>
          <View style={styles.tripIconCircle}>
            <Ionicons name="car" size={20} color="#38bdf8" />
          </View>
          <View>
            <Text style={styles.contextTitle}>Pune Airport Pool Chat</Text>
            <View style={styles.contextSubRow}>
              <View style={styles.liveDot} />
              <Text style={styles.contextSub}>3 co-riders active</Text>
            </View>
          </View>
        </View>

        <View style={styles.syncBadge}>
          <Ionicons name="shield-checkmark" size={13} color="#34d399" />
          <Text style={styles.syncBadgeText}>Verified</Text>
        </View>
      </View>

      {/* Messages Feed */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messageList}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isMe = item.sender === user.displayName;

          return (
            <View
              style={[
                styles.messageRow,
                isMe ? styles.messageRowRight : styles.messageRowLeft,
              ]}
            >
              {!isMe && (
                <View style={styles.avatarMini}>
                  <Text style={styles.avatarMiniText}>
                    {item.sender.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}

              <View
                style={[
                  styles.messageBubble,
                  isMe ? styles.bubbleMe : styles.bubblePeer,
                ]}
              >
                {!isMe && <Text style={styles.peerName}>{item.sender}</Text>}
                <Text style={styles.messageText}>{item.text}</Text>
                <Text
                  style={[
                    styles.timeText,
                    isMe ? styles.timeMe : styles.timePeer,
                  ]}
                >
                  {formatTime(item.timestamp)}
                </Text>
              </View>
            </View>
          );
        }}
      />

      {/* Quick Suggestion Chips */}
      <View style={styles.quickChipsBar}>
        <FlatList
          horizontal
          data={quickChips}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.chipButton}
              onPress={() => handleSend(item)}
            >
              <Text style={styles.chipButtonText}>{item}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Input Bar */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Message co-riders..."
          placeholderTextColor="#64748b"
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={() => handleSend()}
        />
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.sendButton, !inputText.trim() && { opacity: 0.5 }]}
          onPress={() => handleSend()}
          disabled={!inputText.trim()}
        >
          <Ionicons name="send" size={16} color="#082f49" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070b14',
  },
  topContextCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0f172a',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  contextLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tripIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contextTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  contextSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  contextSub: {
    color: '#94a3b8',
    fontSize: 11,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.25)',
  },
  syncBadgeText: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '700',
  },
  messageList: {
    padding: 16,
    gap: 12,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  messageRowLeft: {
    justifyContent: 'flex-start',
  },
  messageRowRight: {
    justifyContent: 'flex-end',
  },
  avatarMini: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarMiniText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '800',
  },
  messageBubble: {
    maxWidth: '78%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    gap: 4,
  },
  bubbleMe: {
    backgroundColor: '#0284c7',
    borderBottomRightRadius: 4,
    shadowColor: '#0284c7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 2,
  },
  bubblePeer: {
    backgroundColor: '#1e293b',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  peerName: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  messageText: {
    color: '#ffffff',
    fontSize: 14,
    lineHeight: 20,
  },
  timeText: {
    fontSize: 10,
    alignSelf: 'flex-end',
    marginTop: 2,
  },
  timeMe: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  timePeer: {
    color: '#64748b',
  },
  quickChipsBar: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginRight: 8,
  },
  chipButtonText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#0f172a',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    gap: 8,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#070b14',
    color: '#ffffff',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 3,
  },
});
