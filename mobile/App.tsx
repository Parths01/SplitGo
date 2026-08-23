import React, { useState } from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { HomeScreen } from './src/screens/HomeScreen';
import { BrowseTripsScreen } from './src/screens/BrowseTripsScreen';
import { PostTripScreen } from './src/screens/PostTripScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { TripsProvider } from './src/lib/TripsContext';
import { ThemeProvider, useTheme } from './src/lib/ThemeContext';
import { UserProfile } from './src/lib/api';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs({ route }: any) {
  const { user, onLogout } = route.params || {};
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: colors.bgTabBar,
            borderTopColor: colors.border,
          },
        ],
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ focused }) => {
          let iconName: any;
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
            return (
              <View style={[styles.iconContainer, focused && { backgroundColor: colors.accentLight }]}>
                <Ionicons name={iconName} size={22} color={focused ? colors.accent : colors.textMuted} />
              </View>
            );
          } else if (route.name === 'Browse') {
            iconName = focused ? 'compass' : 'compass-outline';
            return (
              <View style={[styles.iconContainer, focused && { backgroundColor: colors.accentLight }]}>
                <Ionicons name={iconName} size={22} color={focused ? colors.accent : colors.textMuted} />
              </View>
            );
          } else if (route.name === 'Post') {
            return (
              <View style={[styles.postButtonCircle, { backgroundColor: colors.accent, borderColor: colors.bgPrimary }]}>
                <Ionicons name="add" size={26} color="#ffffff" />
              </View>
            );
          } else if (route.name === 'Chat') {
            iconName = focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline';
            return (
              <View style={[styles.iconContainer, focused && { backgroundColor: colors.accentLight }]}>
                <Ionicons name={iconName} size={22} color={focused ? colors.accent : colors.textMuted} />
              </View>
            );
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
            return (
              <View style={[styles.iconContainer, focused && { backgroundColor: colors.accentLight }]}>
                <Ionicons name={iconName} size={22} color={focused ? colors.accent : colors.textMuted} />
              </View>
            );
          }
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => <HomeScreen {...props} currentUser={user} />}
      </Tab.Screen>
      <Tab.Screen name="Browse">
        {(props) => <BrowseTripsScreen {...props} currentUser={user} />}
      </Tab.Screen>
      <Tab.Screen
        name="Post"
        options={{
          tabBarLabel: 'Create',
        }}
      >
        {(props) => <PostTripScreen {...props} currentUser={user} />}
      </Tab.Screen>
      <Tab.Screen name="Chat">
        {(props) => <ChatScreen {...props} currentUser={user} />}
      </Tab.Screen>
      <Tab.Screen name="Profile">
          {(props) => (
            <ProfileScreen
              {...props}
              currentUser={user}
              onLogout={onLogout}
              onProfileUpdated={(patch) => handleProfileUpdate(patch as any)}
            />
          )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

function MainAppShell() {
  const [user, setUser] = useState<UserProfile | null>(null);

  const handleProfileUpdate = (patch: Partial<UserProfile>) => {
    setUser((prev) => ({ ...(prev || {}), ...(patch || {}) }));
  };
  const { colors, theme } = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bgPrimary }]} edges={['top', 'left', 'right']}>
      <ExpoStatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <View style={[styles.shell, { backgroundColor: colors.bgPrimary }]}>
        {/* Sleek Header */}
        <View style={[styles.header, { backgroundColor: colors.bgHeader, borderBottomColor: colors.border }]}>
          <View style={styles.headerTopRow}>
            <View style={styles.brandRow}>
              <View style={[styles.logoBadge, { backgroundColor: colors.accent }]}>
                <MaterialCommunityIcons name="car-multiple" size={18} color="#ffffff" />
              </View>
              <View>
                <Text style={[styles.kicker, { color: colors.textPrimary }]}>SplitGo</Text>
                <Text style={[styles.headerSub, { color: colors.accent }]}>Campus Ride & Fare Share</Text>
              </View>
            </View>

            {user ? (
              <View style={[styles.userPill, { backgroundColor: colors.badgeBg, borderColor: colors.border }]}>
                <View style={styles.onlineDot} />
                <Ionicons name="person-circle" size={16} color={colors.accent} />
                <Text style={[styles.userPillText, { color: colors.textPrimary }]}>{user.displayName}</Text>
                {user.isStudentVerified && (
                  <View style={styles.verifiedIconBadge}>
                    <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                  </View>
                )}
              </View>
            ) : (
              <View style={[styles.guestPill, { backgroundColor: colors.pillBg, borderColor: colors.border }]}>
                <Ionicons name="shield-checkmark-outline" size={13} color={colors.textMuted} />
                <Text style={[styles.guestPillText, { color: colors.textMuted }]}>Student Portal</Text>
              </View>
            )}
          </View>
        </View>

        {/* Body Container */}
        <View style={styles.bodyContainer}>
          <TripsProvider>
            <NavigationContainer>
              <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
                {!user ? (
                  <Stack.Screen name="Auth">
                    {(props) => (
                      <AuthScreen
                        {...props}
                        currentUser={user}
                        onLoginSuccess={(u: UserProfile) => setUser(u)}
                        onLogout={() => setUser(null)}
                        onNavigateHome={() => {} }
                      />
                    )}
                  </Stack.Screen>
                ) : (
                  <Stack.Screen
                    name="Main"
                    component={MainTabs}
                    initialParams={{ user, onLogout: () => setUser(null) }}
                  />
                )}
              </Stack.Navigator>
            </NavigationContainer>
          </TripsProvider>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <MainAppShell />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  shell: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  kicker: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  userPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  verifiedIconBadge: {
    marginLeft: -2,
  },
  guestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  guestPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  bodyContainer: {
    flex: 1,
  },
  tabBar: {
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 86 : 68,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    paddingTop: 8,
    elevation: 8,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  iconContainer: {
    padding: 4,
    borderRadius: 12,
  },
  postButtonCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -10,
    elevation: 6,
    borderWidth: 3,
  },
});