import React, { useState } from 'react';
import { StyleSheet, Text, View, Platform, TouchableOpacity } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

import { UserProfile } from './src/lib/api';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { BrowseTripsScreen } from './src/screens/BrowseTripsScreen';
import { PostTripScreen } from './src/screens/PostTripScreen';
import { ChatScreen } from './src/screens/ChatScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs({ route }: any) {
  const user = route.params?.user;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#38bdf8',
        tabBarInactiveTintColor: '#64748b',
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: any = 'home';

          if (route.name === 'Home') {
            iconName = focused ? 'sparkles' : 'sparkles-outline';
            return (
              <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
                <Ionicons name={iconName} size={22} color={focused ? '#38bdf8' : '#64748b'} />
              </View>
            );
          } else if (route.name === 'Browse') {
            iconName = focused ? 'compass' : 'compass-outline';
            return (
              <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
                <Ionicons name={iconName} size={22} color={focused ? '#38bdf8' : '#64748b'} />
              </View>
            );
          } else if (route.name === 'Post') {
            return (
              <View style={styles.postButtonCircle}>
                <Ionicons name="add" size={26} color="#082f49" />
              </View>
            );
          } else if (route.name === 'Chat') {
            iconName = focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline';
            return (
              <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
                <Ionicons name={iconName} size={22} color={focused ? '#38bdf8' : '#64748b'} />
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
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ExpoStatusBar style="light" />
        <View style={styles.shell}>
          {/* Sleek Glossy Header */}
          <View style={styles.header}>
            <View style={styles.headerTopRow}>
              <View style={styles.brandRow}>
                <View style={styles.logoBadge}>
                  <MaterialCommunityIcons name="car-multiple" size={18} color="#082f49" />
                </View>
                <View>
                  <Text style={styles.kicker}>SplitGo</Text>
                  <Text style={styles.headerSub}>Campus Ride & Fare Share</Text>
                </View>
              </View>

              {user ? (
                <View style={styles.userPill}>
                  <View style={styles.onlineDot} />
                  <Ionicons name="person-circle" size={16} color="#38bdf8" />
                  <Text style={styles.userPillText}>{user.displayName}</Text>
                  {user.isStudentVerified && (
                    <View style={styles.verifiedIconBadge}>
                      <Ionicons name="checkmark-circle" size={14} color="#34d399" />
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.guestPill}>
                  <Ionicons name="shield-checkmark-outline" size={13} color="#94a3b8" />
                  <Text style={styles.guestPillText}>Student Portal</Text>
                </View>
              )}
            </View>
          </View>

          {/* Body with Navigation Container */}
          <View style={styles.bodyContainer}>
            <NavigationContainer>
              <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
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
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#070b14',
  },
  shell: {
    flex: 1,
    backgroundColor: '#070b14',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
    backgroundColor: 'rgba(11, 19, 43, 0.95)',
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
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  kicker: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  headerSub: {
    color: '#38bdf8',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  userPillText: {
    color: '#f8fafc',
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
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  guestPillText: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '600',
  },
  bodyContainer: {
    flex: 1,
  },
  tabBar: {
    backgroundColor: '#0a101d',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.07)',
    height: Platform.OS === 'ios' ? 86 : 68,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    paddingTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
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
  activeIconContainer: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
  },
  postButtonCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -10,
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
    borderWidth: 3,
    borderColor: '#070b14',
  },
});
