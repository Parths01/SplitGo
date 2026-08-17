import React, { useState } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { UserProfile } from './src/lib/api';
import { AuthScreen } from './src/screens/AuthScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { PostTripScreen } from './src/screens/PostTripScreen';
import { BrowseTripsScreen } from './src/screens/BrowseTripsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs({ route }: any) {
  const user = route.params?.user;
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#38bdf8',
        tabBarInactiveTintColor: '#94a3b8',
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Browse">
        {() => <BrowseTripsScreen currentUser={user} />}
      </Tab.Screen>
      <Tab.Screen name="Post">
        {() => <PostTripScreen currentUser={user} />}
      </Tab.Screen>
      <Tab.Screen name="Chat" component={ChatScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpoStatusBar style="light" />
      <StatusBar barStyle="light-content" />
      <View style={styles.shell}>
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <Text style={styles.kicker}>SplitGo</Text>
            {user ? (
              <View style={styles.userPill}>
                <View style={styles.onlineDot} />
                <Text style={styles.userPillText}>{user.displayName}</Text>
                {user.isStudentVerified && <Text style={styles.verifiedIcon}>✓</Text>}
              </View>
            ) : (
              <View style={styles.guestPill}>
                <Text style={styles.guestPillText}>Not Signed In</Text>
              </View>
            )}
          </View>
          <Text style={styles.headerTitle}>Ride sharing & fare splitting</Text>
        </View>

        <View style={styles.bodyContainer}>
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              {!user ? (
                <Stack.Screen name="Auth">
                  {(props) => (
                    <AuthScreen 
                      {...props} 
                      currentUser={user}
                      onLoginSuccess={setUser}
                      onLogout={() => setUser(null)}
                      onNavigateHome={() => {}} 
                    />
                  )}
                </Stack.Screen>
              ) : (
                <Stack.Screen name="Main" component={MainTabs} initialParams={{ user }} />
              )}
            </Stack.Navigator>
          </NavigationContainer>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#020617',
  },
  shell: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 14,
    backgroundColor: '#020617',
  },
  header: {
    gap: 4,
    paddingVertical: 4,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    color: '#38bdf8',
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontSize: 13,
    fontWeight: '900',
  },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(56,189,248,0.12)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.3)',
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  userPillText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '700',
  },
  verifiedIcon: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '800',
  },
  guestPill: {
    backgroundColor: 'rgba(148,163,184,0.1)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  guestPillText: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#f8fafc',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  bodyContainer: {
    flex: 1,
  },
  tabBar: {
    backgroundColor: '#0f172a',
    borderTopColor: 'rgba(148,163,184,0.16)',
  }
});
