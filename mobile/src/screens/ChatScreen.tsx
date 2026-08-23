import React, { useState, useEffect, useRef, useMemo } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ref, onValue, push } from 'firebase/database';
import { getRealtimeDatabase } from '../lib/firebase';
import { hasFirebaseConfig } from '../lib/config';
import { UserProfile, fetchTripMessages, sendTripMessage } from '../lib/api';
import { useTrips } from '../lib/TripsContext';
import { useTheme } from '../lib/ThemeContext';

type Message = {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
  isMe?: boolean;
};

type Conversation = {
  id: string;
  tripId: number;
  name: string;
  isGroup: boolean;
  avatarColor: string;
  avatarIcon?: string;
  badge?: string;
  verified: boolean;
  online: boolean;
  rideContext?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  membersCount?: number;
};

interface ChatScreenProps {
  route?: any;
  currentUser?: UserProfile | null;
}

export function ChatScreen({ route, currentUser }: ChatScreenProps) {
  const navigation = useNavigation<any>();
  const { colors, isDark } = useTheme();
  const user = currentUser || { displayName: 'Parth' };
  const flatListRef = useRef<FlatList>(null);
  const db = getRealtimeDatabase();

  const { joinedTripIds, joinedTrips } = useTrips();

  // All trip-specific conversations catalog (each mapped to a specific tripId)
  const [allConversations, setAllConversations] = useState<Conversation[]>([
    {
      id: 'group_airport_1',
      tripId: 1,
      name: 'Pune Airport (PNQ) Uber XL',
      isGroup: true,
      avatarColor: '#38bdf8',
      avatarIcon: 'airplane',
      badge: 'Tomorrow 05:30 AM',
      verified: true,
      online: true,
      rideContext: 'Uber XL Split • MIT-WPU ➔ Airport PNQ • ₹280/seat',
      lastMessage: 'Tap to view live messages with co-riders.',
      lastMessageTime: 'Live',
      unreadCount: 0,
      membersCount: 4,
    },
    {
      id: 'dm_aarav_1',
      tripId: 1,
      name: 'Aarav Sharma',
      isGroup: false,
      avatarColor: '#34d399',
      badge: 'MIT-WPU CSE',
      verified: true,
      online: true,
      rideContext: 'Co-rider in Airport Pool',
      lastMessage: 'Direct chat with Aarav',
      lastMessageTime: 'Live',
      unreadCount: 0,
    },
    {
      id: 'group_hinjawadi_2',
      tripId: 2,
      name: 'Hinjawadi Daily Carpool',
      isGroup: true,
      avatarColor: '#f59e0b',
      avatarIcon: 'car-sport',
      badge: 'Daily 08:45 AM',
      verified: true,
      online: true,
      rideContext: 'Sedan Carpool • Kothrud Depot ➔ Hinjawadi Phase 1 • ₹120/seat',
      lastMessage: 'Tap to view live messages with co-riders.',
      lastMessageTime: 'Live',
      unreadCount: 0,
      membersCount: 3,
    },
    {
      id: 'group_lonavala_3',
      tripId: 3,
      name: 'Lonavala Weekend Trek Pool',
      isGroup: true,
      avatarColor: '#f43f5e',
      avatarIcon: 'trail-sign',
      badge: 'Saturday 07:00 AM',
      verified: true,
      online: false,
      rideContext: 'Ertiga SUV • Pune ➔ Lonavala Bhushi Dam • ₹450/person',
      lastMessage: 'Tap to view live messages with co-riders.',
      lastMessageTime: 'Live',
      unreadCount: 0,
      membersCount: 5,
    },
    {
      id: 'group_phoenix_4',
      tripId: 4,
      name: 'Phoenix Mall Auto Pool',
      isGroup: true,
      avatarColor: '#a78bfa',
      avatarIcon: 'bicycle',
      badge: 'Today 06:30 PM',
      verified: true,
      online: true,
      rideContext: 'Ola Auto Pool • Campus Gate ➔ Viman Nagar • ₹80/person',
      lastMessage: 'Tap to view live messages with co-riders.',
      lastMessageTime: 'Live',
      unreadCount: 0,
      membersCount: 3,
    },
    {
      id: 'group_mumbai_5',
      tripId: 5,
      name: 'Mumbai Dadar Express Ride',
      isGroup: true,
      avatarColor: '#10b981',
      avatarIcon: 'car',
      badge: 'Friday 06:30 AM',
      verified: true,
      online: false,
      rideContext: 'AC Cab • Wakad Chowk ➔ Dadar TT Mumbai • ₹550/person',
      lastMessage: 'Tap to view live messages with co-riders.',
      lastMessageTime: 'Live',
      unreadCount: 0,
      membersCount: 4,
    },
  ]);

  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'groups' | 'dms'>('all');

  // PRIVACY FILTER: Only include conversations from trips the user has JOINED or HOSTED!
  const visibleConversations = useMemo(() => {
    return allConversations.filter((c) => {
      const isTripJoined = joinedTripIds.includes(c.tripId);
      if (!isTripJoined) return false;

      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.rideContext && c.rideContext.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;
      if (activeFilter === 'groups') return c.isGroup;
      if (activeFilter === 'dms') return !c.isGroup;
      return true;
    });
  }, [allConversations, joinedTripIds, searchQuery, activeFilter]);

  // Real-time listener & Polling when a conversation is open
  useEffect(() => {
    if (!activeConversation) return;

    let isMounted = true;

    // 1. Backend REST Realtime Polling
    const syncBackendMessages = async () => {
      const dbMsgs = await fetchTripMessages(activeConversation.tripId);
      if (isMounted && Array.isArray(dbMsgs)) {
        const formatted: Message[] = dbMsgs.map((m: any) => ({
          id: String(m.id || m.sentAt || Math.random()),
          sender: m.senderName || 'Student',
          text: m.messageText || '',
          timestamp: m.sentAt ? new Date(m.sentAt).getTime() : Date.now(),
          isMe: (m.senderName || '').trim() === user.displayName.trim(),
        }));

        setMessages((prev) => {
          // If different length or new messages, update
          if (formatted.length !== prev.length || formatted.length > 0) {
            return formatted;
          }
          return prev;
        });
      }
    };

    syncBackendMessages();
    const intervalId = setInterval(syncBackendMessages, 2500);

    // 2. Firebase Realtime Database listener (if configured)
    let unsubscribeFirebase: (() => void) | undefined;
    if (hasFirebaseConfig && db) {
      const chatRef = ref(db, `chats/trip_${activeConversation.tripId}`);
      unsubscribeFirebase = onValue(chatRef, (snapshot) => {
        const data = snapshot.val();
        if (data && isMounted) {
          const parsedMessages: Message[] = Object.keys(data).map((key) => ({
            id: key,
            sender: data[key].sender,
            text: data[key].text,
            timestamp: data[key].timestamp,
            isMe: data[key].sender === user.displayName,
          }));
          parsedMessages.sort((a, b) => a.timestamp - b.timestamp);
          setMessages(parsedMessages);
        }
      });
    }

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      if (unsubscribeFirebase) unsubscribeFirebase();
    };
  }, [activeConversation, db, user.displayName]);

  // Handle direct navigation from Browse / Post screen
  useEffect(() => {
    if (route?.params?.tripId) {
      const numericTripId = Number(route.params.tripId);
      let target = allConversations.find((c) => c.tripId === numericTripId);

      if (!target && route.params.tripTitle) {
        const dynamicConvo: Conversation = {
          id: `group_dynamic_${numericTripId}`,
          tripId: numericTripId,
          name: route.params.tripTitle,
          isGroup: true,
          avatarColor: '#38bdf8',
          avatarIcon: 'car-multiple',
          badge: 'Live Pool',
          verified: true,
          online: true,
          rideContext: `Active Ride Pool #${numericTripId}`,
          lastMessage: 'Private group chat created.',
          lastMessageTime: 'Now',
          unreadCount: 0,
          membersCount: 1,
        };

        setAllConversations((prev) => [dynamicConvo, ...prev]);
        target = dynamicConvo;
      }

      if (target) {
        openChat(target);
      }
    }
  }, [route?.params]);

  const openChat = (convo: Conversation) => {
    setActiveConversation(convo);
    setMessages([]); // Clear and load real-time messages
  };

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || !activeConversation) return;

    const trimmedText = text.trim();
    setInputText('');

    // Optimistic local add
    const optimisticMsg: Message = {
      id: String(Date.now()),
      sender: user.displayName,
      text: trimmedText,
      timestamp: Date.now(),
      isMe: true,
    };

    setMessages((prev) => [...prev, optimisticMsg]);

    // Update conversation last message in list
    setAllConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? {
              ...c,
              lastMessage: `${user.displayName}: ${trimmedText}`,
              lastMessageTime: 'Just now',
            }
          : c
      )
    );

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 80);

    // 1. Send to Backend Database API
    await sendTripMessage(activeConversation.tripId, user.displayName, trimmedText);

    // 2. Send to Firebase Realtime Database (if active)
    if (hasFirebaseConfig && db) {
      const chatRef = ref(db, `chats/trip_${activeConversation.tripId}`);
      push(chatRef, {
        sender: user.displayName,
        text: trimmedText,
        timestamp: Date.now(),
      });
    }
  };

  const formatTime = (ts: number) => {
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const quickChips = [
    'I am at the gate 📍',
    'Cab arriving in 5 mins 🚖',
    'Fare split sent 💸',
    'Ready! 👍',
  ];

  // ==========================================
  // VIEW 2: ACTIVE INDIVIDUAL / GROUP CHAT SCREEN
  // ==========================================
  if (activeConversation) {
    return (
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.bgPrimary }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Chat Bar */}
        <View style={styles.chatTopBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setActiveConversation(null)}
          >
            <Ionicons name="chevron-back" size={24} color="#38bdf8" />
          </TouchableOpacity>

          <View style={styles.chatTargetHeader}>
            <View style={[styles.avatarBox, { backgroundColor: activeConversation.avatarColor }]}>
              {activeConversation.isGroup ? (
                <Ionicons name="people" size={18} color="#082f49" />
              ) : (
                <Text style={styles.avatarInitial}>
                  {activeConversation.name.charAt(0).toUpperCase()}
                </Text>
              )}
              {activeConversation.online && <View style={styles.onlineBadgeDot} />}
            </View>

            <View style={styles.chatTargetInfo}>
              <View style={styles.targetNameRow}>
                <Text style={styles.targetName} numberOfLines={1}>
                  {activeConversation.name}
                </Text>
                {activeConversation.verified && (
                  <Ionicons name="checkmark-circle" size={14} color="#34d399" />
                )}
              </View>
              <Text style={styles.targetStatus}>
                {activeConversation.isGroup
                  ? `${activeConversation.membersCount || 4} verified riders in pool`
                  : activeConversation.online
                  ? 'Real-Time Sync • Active'
                  : 'College Verified'}
              </Text>
            </View>
          </View>

          <View style={styles.chatHeaderActions}>
            <TouchableOpacity style={styles.actionIconBtn}>
              <Ionicons name="call-outline" size={19} color="#94a3b8" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionIconBtn}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#34d399" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Private Ride Banner */}
        {activeConversation.rideContext && (
          <View style={styles.rideContextBanner}>
            <View style={styles.rideContextLeft}>
              <Ionicons name="lock-closed" size={13} color="#38bdf8" />
              <Text style={styles.rideContextText} numberOfLines={1}>
                {activeConversation.rideContext}
              </Text>
            </View>
            <View style={styles.activeTag}>
              <Text style={styles.activeTagText}>Joined</Text>
            </View>
          </View>
        )}

        {/* Messages Feed */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyMessagesBox}>
              <Ionicons name="chatbubbles-outline" size={36} color="#334155" />
              <Text style={styles.emptyMessagesText}>
                No messages yet. Send a message to coordinate with co-riders in real-time!
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isMe = item.isMe || item.sender === user.displayName;

            return (
              <View
                style={[
                  styles.messageRow,
                  isMe ? styles.messageRowRight : styles.messageRowLeft,
                ]}
              >
                {!isMe && (
                  <View style={styles.avatarPeerMini}>
                    <Text style={styles.avatarPeerMiniText}>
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
                  {!isMe && activeConversation.isGroup && (
                    <Text style={styles.peerSenderName}>{item.sender}</Text>
                  )}
                  <Text style={styles.messageContentText}>{item.text}</Text>
                  <View style={styles.msgFooterRow}>
                    <Text
                      style={[
                        styles.timeLabel,
                        isMe ? styles.timeMe : styles.timePeer,
                      ]}
                    >
                      {formatTime(item.timestamp)}
                    </Text>
                    {isMe && (
                      <Ionicons name="checkmark-done" size={14} color="#7dd3fc" />
                    )}
                  </View>
                </View>
              </View>
            );
          }}
        />

        {/* Quick Chips */}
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

        {/* Bottom Input Box */}
        <View style={styles.bottomInputBar}>
          <TouchableOpacity style={styles.attachBtn}>
            <Ionicons name="add-circle-outline" size={24} color="#64748b" />
          </TouchableOpacity>
          <TextInput
            style={styles.msgInput}
            placeholder={`Message pool members...`}
            placeholderTextColor="#64748b"
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={() => handleSend()}
          />
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.sendIconBtn, !inputText.trim() && { opacity: 0.5 }]}
            onPress={() => handleSend()}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={16} color="#082f49" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // ==========================================
  // VIEW 1: CONVERSATIONS INBOX (PRIVACY-PROTECTED)
  // ==========================================
  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {/* Header */}
      <View style={styles.inboxHeader}>
        <View>
          <Text style={styles.inboxTitle}>Messages</Text>
          <Text style={styles.inboxSubtitle}>Private chats for your joined rides</Text>
        </View>
        <View style={styles.privacyBadge}>
          <Ionicons name="shield-checkmark" size={14} color="#34d399" />
          <Text style={styles.privacyBadgeText}>Encrypted & Private</Text>
        </View>
      </View>

      {/* When NO TRIPS are joined yet -> Show Privacy Locked State */}
      {joinedTripIds.length === 0 ? (
        <View style={styles.lockedStateContainer}>
          <View style={styles.lockIconCircle}>
            <Ionicons name="lock-closed" size={42} color="#38bdf8" />
          </View>
          <Text style={styles.lockedTitle}>Trip Chats are Private 🔒</Text>
          <Text style={styles.lockedDesc}>
            To protect student privacy and avoid spam, co-rider lists and group chats only unlock after you join or host a ride.
          </Text>

          <View style={styles.privacyInfoCard}>
            <View style={styles.privacyBullet}>
              <Ionicons name="checkmark-circle" size={16} color="#34d399" />
              <Text style={styles.privacyBulletText}>
                No random public exposure of your contact info.
              </Text>
            </View>
            <View style={styles.privacyBullet}>
              <Ionicons name="checkmark-circle" size={16} color="#34d399" />
              <Text style={styles.privacyBulletText}>
                Instant group chat with verified peers when you join a ride.
              </Text>
            </View>
            <View style={styles.privacyBullet}>
              <Ionicons name="checkmark-circle" size={16} color="#34d399" />
              <Text style={styles.privacyBulletText}>
                Easy UPI split calculation & pickup coordination.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.browseRidesBtn}
            onPress={() => navigation.navigate('Browse')}
          >
            <Ionicons name="compass" size={18} color="#082f49" />
            <Text style={styles.browseRidesBtnText}>Explore Trips to Join →</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Search Bar */}
          <View style={styles.searchBarBox}>
            <Ionicons name="search" size={18} color="#64748b" />
            <TextInput
              style={styles.searchBarInput}
              placeholder="Search your active ride chats..."
              placeholderTextColor="#64748b"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color="#94a3b8" />
              </TouchableOpacity>
            )}
          </View>

          {/* Filter Tabs */}
          <View style={styles.filterTabsRow}>
            <TouchableOpacity
              style={[styles.filterTab, activeFilter === 'all' && styles.filterTabActive]}
              onPress={() => setActiveFilter('all')}
            >
              <Text style={[styles.filterTabText, activeFilter === 'all' && styles.filterTabTextActive]}>
                All ({visibleConversations.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterTab, activeFilter === 'groups' && styles.filterTabActive]}
              onPress={() => setActiveFilter('groups')}
            >
              <Text style={[styles.filterTabText, activeFilter === 'groups' && styles.filterTabTextActive]}>
                🚗 Ride Groups
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterTab, activeFilter === 'dms' && styles.filterTabActive]}
              onPress={() => setActiveFilter('dms')}
            >
              <Text style={[styles.filterTabText, activeFilter === 'dms' && styles.filterTabTextActive]}>
                💬 Direct
              </Text>
            </TouchableOpacity>
          </View>

          {/* Conversations List */}
          <FlatList
            data={visibleConversations}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.inboxList}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyInbox}>
                <Ionicons name="search-outline" size={40} color="#334155" />
                <Text style={styles.emptyInboxText}>No matching joined chats</Text>
              </View>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={0.75}
                style={styles.conversationCard}
                onPress={() => openChat(item)}
              >
                {/* Avatar */}
                <View style={[styles.inboxAvatar, { backgroundColor: item.avatarColor }]}>
                  {item.isGroup ? (
                    <Ionicons
                      name={(item.avatarIcon as any) || 'people'}
                      size={20}
                      color="#082f49"
                    />
                  ) : (
                    <Text style={styles.inboxAvatarText}>
                      {item.name.charAt(0).toUpperCase()}
                    </Text>
                  )}
                  {item.online && <View style={styles.onlineDotIndicator} />}
                </View>

                {/* Details */}
                <View style={styles.inboxDetailsCol}>
                  <View style={styles.inboxTopRow}>
                    <View style={styles.nameBadgeRow}>
                      <Text style={styles.convoName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      {item.verified && (
                        <Ionicons name="checkmark-circle" size={13} color="#34d399" />
                      )}
                      {item.badge && (
                        <View style={styles.convoBadge}>
                          <Text style={styles.convoBadgeText}>{item.badge}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.convoTime}>{item.lastMessageTime}</Text>
                  </View>

                  <View style={styles.inboxBottomRow}>
                    <Text
                      style={[
                        styles.lastMessageText,
                        item.unreadCount > 0 && styles.lastMessageUnread,
                      ]}
                      numberOfLines={1}
                    >
                      {item.lastMessage}
                    </Text>

                    {item.unreadCount > 0 && (
                      <View style={styles.unreadCountBadge}>
                        <Text style={styles.unreadCountText}>{item.unreadCount}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070b14',
  },
  inboxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 12,
  },
  inboxTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  inboxSubtitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  privacyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.25)',
  },
  privacyBadgeText: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '700',
  },
  lockedStateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  lockIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  lockedTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  lockedDesc: {
    color: '#94a3b8',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: 8,
  },
  privacyInfoCard: {
    backgroundColor: '#0d1527',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    width: '100%',
    gap: 10,
    marginVertical: 6,
  },
  privacyBullet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  privacyBulletText: {
    color: '#cbd5e1',
    fontSize: 12,
    flex: 1,
    lineHeight: 16,
  },
  browseRidesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#38bdf8',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 999,
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
    marginTop: 6,
  },
  browseRidesBtnText: {
    color: '#082f49',
    fontSize: 14,
    fontWeight: '900',
  },
  searchBarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0f172a',
    marginHorizontal: 18,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  searchBarInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 13,
  },
  filterTabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 18,
    gap: 8,
    marginVertical: 12,
  },
  filterTab: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  filterTabActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderColor: '#38bdf8',
  },
  filterTabText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  filterTabTextActive: {
    color: '#38bdf8',
    fontWeight: '800',
  },
  inboxList: {
    paddingHorizontal: 18,
    gap: 10,
    paddingBottom: 24,
  },
  conversationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#0d1527',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
  inboxAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  inboxAvatarText: {
    color: '#082f49',
    fontSize: 20,
    fontWeight: '900',
  },
  onlineDotIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10b981',
    borderWidth: 2,
    borderColor: '#0d1527',
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  inboxDetailsCol: {
    flex: 1,
    gap: 4,
  },
  inboxTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    paddingRight: 8,
  },
  convoName: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  convoBadge: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
  },
  convoBadgeText: {
    color: '#38bdf8',
    fontSize: 10,
    fontWeight: '700',
  },
  convoTime: {
    color: '#64748b',
    fontSize: 11,
  },
  inboxBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  lastMessageText: {
    color: '#94a3b8',
    fontSize: 13,
    flex: 1,
  },
  lastMessageUnread: {
    color: '#f8fafc',
    fontWeight: '700',
  },
  unreadCountBadge: {
    backgroundColor: '#38bdf8',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadCountText: {
    color: '#082f49',
    fontSize: 11,
    fontWeight: '900',
  },
  emptyInbox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 10,
  },
  emptyInboxText: {
    color: '#64748b',
    fontSize: 14,
  },
  chatTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
    gap: 8,
  },
  backBtn: {
    padding: 4,
  },
  chatTargetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  avatarBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarInitial: {
    color: '#082f49',
    fontSize: 16,
    fontWeight: '900',
  },
  onlineBadgeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10b981',
    borderWidth: 2,
    borderColor: '#0f172a',
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  chatTargetInfo: {
    flex: 1,
    gap: 1,
  },
  targetNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  targetName: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  targetStatus: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '600',
  },
  chatHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionIconBtn: {
    padding: 6,
  },
  rideContextBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(56, 189, 248, 0.15)',
  },
  rideContextLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    paddingRight: 10,
  },
  rideContextText: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '600',
  },
  activeTag: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  activeTagText: {
    color: '#6ee7b7',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  messageList: {
    padding: 16,
    gap: 10,
    flexGrow: 1,
  },
  emptyMessagesBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    gap: 10,
  },
  emptyMessagesText: {
    color: '#64748b',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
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
  avatarPeerMini: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPeerMiniText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '800',
  },
  messageBubble: {
    maxWidth: '78%',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 18,
    gap: 3,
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
  peerSenderName: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  messageContentText: {
    color: '#ffffff',
    fontSize: 14,
    lineHeight: 20,
  },
  msgFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 2,
  },
  timeLabel: {
    fontSize: 10,
  },
  timeMe: {
    color: 'rgba(255, 255, 255, 0.75)',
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
  bottomInputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#0f172a',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    gap: 8,
  },
  attachBtn: {
    padding: 4,
  },
  msgInput: {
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
  sendIconBtn: {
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
