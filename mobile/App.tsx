import React, { useState } from 'react';
import { Pressable, SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

import { appConfig } from './src/lib/config';
import { AuthScreen } from './src/screens/AuthScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { HomeScreen } from './src/screens/HomeScreen';

type Section = 'home' | 'auth' | 'chat';

export default function App() {
  const [section, setSection] = useState<Section>('home');
  const mockEmail = 'demo@splitgo.app';
  const mockOtp = '482913';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpoStatusBar style="light" />
      <StatusBar barStyle="light-content" />

      <View style={styles.shell}>
        <View style={styles.header}>
          <Text style={styles.kicker}>SplitGo</Text>
          <Text style={styles.headerTitle}>Mobile-first split expenses demo</Text>
          <Text style={styles.headerBody}>
            API: {appConfig.apiUrl}
          </Text>
        </View>

        <View style={styles.tabs}>
          <TabButton label="Home" active={section === 'home'} onPress={() => setSection('home')} />
          <TabButton label="Auth" active={section === 'auth'} onPress={() => setSection('auth')} />
          <TabButton label="Chat" active={section === 'chat'} onPress={() => setSection('chat')} />
        </View>

        {section === 'home' ? (
          <HomeScreen onOpenAuth={() => setSection('auth')} onOpenChat={() => setSection('chat')} />
        ) : null}
        {section === 'auth' ? <AuthScreen email={mockEmail} otpCode={mockOtp} /> : null}
        {section === 'chat' ? <ChatScreen /> : null}
      </View>
    </SafeAreaView>
  );
}

type TabButtonProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

function TabButton({ label, active, onPress }: TabButtonProps) {
  return (
    <Pressable onPress={onPress} style={[styles.tab, active ? styles.tabActive : null]}>
      <Text style={[styles.tabLabel, active ? styles.tabLabelActive : null]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#020617',
  },
  shell: {
    flex: 1,
    padding: 20,
    gap: 18,
    backgroundColor: '#020617',
  },
  header: {
    gap: 6,
    paddingVertical: 8,
  },
  kicker: {
    color: '#38bdf8',
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontSize: 12,
    fontWeight: '800',
  },
  headerTitle: {
    color: '#f8fafc',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
  },
  headerBody: {
    color: '#94a3b8',
    fontSize: 14,
  },
  tabs: {
    flexDirection: 'row',
    gap: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.16)',
  },
  tabActive: {
    backgroundColor: '#38bdf8',
    borderColor: '#38bdf8',
  },
  tabLabel: {
    color: '#cbd5e1',
    fontWeight: '800',
  },
  tabLabelActive: {
    color: '#082f49',
  },
});
