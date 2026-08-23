import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5, Feather } from '@expo/vector-icons';
import { UserProfile } from '../lib/api';
import { useTheme } from '../lib/ThemeContext';

const { width } = Dimensions.get('window');

interface HomeScreenProps {
  currentUser?: UserProfile | null;
}

export function HomeScreen({ currentUser }: HomeScreenProps) {
  const navigation = useNavigation<any>();
  const { colors, isDark } = useTheme();

  const quickActions = [
    {
      id: 'browse',
      title: 'Find a Ride',
      subtitle: 'Join open student carpools',
      icon: 'compass',
      iconFamily: 'Ionicons',
      color: '#38bdf8',
      bgGradient: 'rgba(56, 189, 248, 0.12)',
      borderColor: 'rgba(56, 189, 248, 0.3)',
      screen: 'Browse',
    },
    {
      id: 'post',
      title: 'Host a Pool',
      subtitle: 'Offer cab or car seats',
      icon: 'add-circle',
      iconFamily: 'Ionicons',
      color: '#34d399',
      bgGradient: 'rgba(52, 211, 153, 0.12)',
      borderColor: 'rgba(52, 211, 153, 0.3)',
      screen: 'Post',
    },
    {
      id: 'chat',
      title: 'Trip Chat',
      subtitle: 'Coordinate live with co-riders',
      icon: 'chatbubbles',
      iconFamily: 'Ionicons',
      color: '#a78bfa',
      bgGradient: 'rgba(167, 139, 250, 0.12)',
      borderColor: 'rgba(167, 139, 250, 0.3)',
      screen: 'Chat',
    },
    {
      id: 'fares',
      title: 'Fare Split',
      subtitle: 'Zero math, instant fair split',
      icon: 'calculator',
      iconFamily: 'Ionicons',
      color: '#fbbf24',
      bgGradient: 'rgba(251, 191, 36, 0.12)',
      borderColor: 'rgba(251, 191, 36, 0.3)',
      screen: 'Browse',
    },
  ];

  const popularRoutes = [
    {
      id: '1',
      title: 'Airport Express (PNQ)',
      from: 'MIT-WPU Kothrud',
      to: 'Pune Airport',
      fare: '₹280',
      time: '45 mins',
      vehicle: 'Uber XL',
      icon: 'airplane',
      badgeColor: '#38bdf8',
    },
    {
      id: '2',
      title: 'Hinjawadi IT Park',
      from: 'Paud Road Depot',
      to: 'Phase 1 Circle',
      fare: '₹120',
      time: '35 mins',
      vehicle: 'Carpool',
      icon: 'briefcase',
      badgeColor: '#34d399',
    },
    {
      id: '3',
      title: 'Lonavala Weekend Trek',
      from: 'Pune Station',
      to: 'Bhushi Dam',
      fare: '₹450',
      time: '1.5 hrs',
      vehicle: 'SUV',
      icon: 'trail-sign',
      badgeColor: '#fbbf24',
    },
    {
      id: '4',
      title: 'Phoenix Marketcity',
      from: 'Campus Gate',
      to: 'Viman Nagar',
      fare: '₹80',
      time: '25 mins',
      vehicle: 'Auto',
      icon: 'film',
      badgeColor: '#f43f5e',
    },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bgPrimary }]} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      {/* Hero Welcome Banner */}
      <View style={[styles.heroCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
        <View style={styles.heroTopRow}>
          <View style={styles.heroTextCol}>
            <View style={styles.badgeRow}>
              <View style={styles.livePill}>
                <View style={styles.pulsingDot} />
                <Text style={styles.livePillText}>Campus Active</Text>
              </View>
              {currentUser?.isStudentVerified && (
                <View style={styles.verifiedTag}>
                  <Ionicons name="checkmark-circle" size={12} color="#34d399" />
                  <Text style={styles.verifiedTagText}>Verified Student</Text>
                </View>
              )}
            </View>

            <Text style={[styles.heroGreeting, { color: colors.textPrimary }]}>
              Hey, {currentUser?.displayName || 'Student'}! 👋
            </Text>
            <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
              Share cabs, split expressway tolls & ride safe with verified peers.
            </Text>
          </View>

          <View style={styles.avatarLarge}>
            <Text style={styles.avatarText}>
              {(currentUser?.displayName || 'P').charAt(0).toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Live Metrics Row */}
        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <Text style={styles.metricNumber}>5+</Text>
            <Text style={styles.metricLabel}>Open Rides</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={[styles.metricNumber, { color: '#34d399' }]}>65%</Text>
            <Text style={styles.metricLabel}>Avg Saved</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={[styles.metricNumber, { color: '#a78bfa' }]}>100%</Text>
            <Text style={styles.metricLabel}>College Only</Text>
          </View>
        </View>
      </View>

      {/* Quick Action Grid */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Quick Actions</Text>
        <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>Tap to jump in</Text>
      </View>

      {/* SOS Emergency Quick Alert Button if contact configured */}
      {currentUser?.emergencyContact && (
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.sosBannerCard, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.12)' : '#fef2f2', borderColor: 'rgba(239, 68, 68, 0.35)' }]}
          onPress={() => {
            Alert.alert(
              '🚨 Emergency SOS Triggered',
              `Simulated SOS SMS with live GPS coordinates sent to ${currentUser.emergencyContact?.name} (${currentUser.emergencyContact?.phone}) and MIT Campus Security (020-25431795).`,
              [{ text: 'Dismiss SOS', style: 'cancel' }]
            );
          }}
        >
          <View style={styles.sosBannerIconBox}>
            <Ionicons name="warning" size={22} color="#ffffff" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.sosBannerTitle}>1-Tap Ride SOS Alert</Text>
              <View style={styles.sosLiveDot} />
            </View>
            <Text style={[styles.sosBannerSubtitle, { color: colors.textSecondary }]}>
              Alerts {currentUser.emergencyContact.name} ({currentUser.emergencyContact.relation}) & Campus Police
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#ef4444" />
        </TouchableOpacity>
      )}

      <View style={styles.gridContainer}>
        {quickActions.map((action) => (
          <TouchableOpacity
            key={action.id}
            activeOpacity={0.8}
            style={[
              styles.actionCard,
              {
                backgroundColor: action.bgGradient,
                borderColor: action.borderColor,
              },
            ]}
            onPress={() => navigation.navigate(action.screen)}
          >
            <View style={[styles.actionIconBox, { backgroundColor: action.color }]}>
              <Ionicons name={action.icon as any} size={22} color="#082f49" />
            </View>
            <Text style={styles.actionTitle}>{action.title}</Text>
            <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Popular Campus Routes */}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name="flame" size={20} color="#f97316" />
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Popular Campus Routes</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Browse')}>
          <Text style={styles.seeAllText}>View all →</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.routesList}>
        {popularRoutes.map((route) => (
          <TouchableOpacity
            key={route.id}
            activeOpacity={0.85}
            style={styles.routeCard}
            onPress={() => navigation.navigate('Browse')}
          >
            <View style={styles.routeCardHeader}>
              <View style={styles.routeIconPill}>
                <Ionicons name={route.icon as any} size={15} color="#38bdf8" />
                <Text style={styles.routeTitle}>{route.title}</Text>
              </View>
              <View style={[styles.vehicleTag, { borderColor: route.badgeColor }]}>
                <Text style={[styles.vehicleTagText, { color: route.badgeColor }]}>{route.vehicle}</Text>
              </View>
            </View>

            <View style={styles.routePathContainer}>
              <View style={styles.timelineIndicators}>
                <View style={styles.greenDot} />
                <View style={styles.dashedLine} />
                <View style={styles.redDot} />
              </View>
              <View style={styles.locationsText}>
                <Text style={styles.locationSource} numberOfLines={1}>{route.from}</Text>
                <Text style={styles.locationDest} numberOfLines={1}>{route.to}</Text>
              </View>
            </View>

            <View style={styles.routeCardFooter}>
              <View style={styles.durationChip}>
                <Feather name="clock" size={12} color="#94a3b8" />
                <Text style={styles.durationText}>{route.time}</Text>
              </View>
              <View style={styles.fareChip}>
                <Text style={styles.fareLabel}>Split est.</Text>
                <Text style={styles.fareValue}>{route.fare}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Trust & Safety Banner */}
      <View style={styles.trustBanner}>
        <View style={styles.trustIconCircle}>
          <Ionicons name="shield-checkmark" size={24} color="#38bdf8" />
        </View>
        <View style={styles.trustContent}>
          <Text style={styles.trustTitle}>100% Student Verified Platform</Text>
          <Text style={styles.trustDesc}>
            Every rider is verified with an official college email. Direct UPI settlements with zero commissions.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070b14',
  },
  contentContainer: {
    padding: 18,
    gap: 20,
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: '#0d1527',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.2)',
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 4,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  heroTextCol: {
    flex: 1,
    paddingRight: 12,
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  pulsingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  livePillText: {
    color: '#6ee7b7',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  verifiedTagText: {
    color: '#38bdf8',
    fontSize: 10,
    fontWeight: '700',
  },
  heroGreeting: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 18,
  },
  avatarLarge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarText: {
    color: '#082f49',
    fontSize: 22,
    fontWeight: '900',
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  metricItem: {
    alignItems: 'center',
    gap: 2,
  },
  metricNumber: {
    color: '#38bdf8',
    fontSize: 18,
    fontWeight: '900',
  },
  metricLabel: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '600',
  },
  metricDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  seeAllText: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: '700',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: (width - 36 - 12) / 2,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    gap: 8,
  },
  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  actionTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  actionSubtitle: {
    color: '#94a3b8',
    fontSize: 11,
    lineHeight: 15,
  },
  routesList: {
    gap: 12,
  },
  routeCard: {
    backgroundColor: '#0f172a',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 12,
  },
  routeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  routeIconPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  routeTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  vehicleTag: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  vehicleTagText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  routePathContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(2, 6, 23, 0.5)',
    padding: 10,
    borderRadius: 12,
  },
  timelineIndicators: {
    alignItems: 'center',
    gap: 2,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
  },
  dashedLine: {
    width: 1,
    height: 14,
    backgroundColor: '#475569',
  },
  redDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
  },
  locationsText: {
    flex: 1,
    gap: 4,
  },
  locationSource: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '600',
  },
  locationDest: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '500',
  },
  routeCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  durationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  durationText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  fareChip: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  fareLabel: {
    color: '#64748b',
    fontSize: 11,
  },
  fareValue: {
    color: '#34d399',
    fontSize: 15,
    fontWeight: '800',
  },
  trustBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.2)',
  },
  trustIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustContent: {
    flex: 1,
    gap: 2,
  },
  trustTitle: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '800',
  },
  trustDesc: {
    color: '#94a3b8',
    fontSize: 11,
    lineHeight: 16,
  },
  sosBannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    marginBottom: 12,
  },
  sosBannerIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosBannerTitle: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '900',
  },
  sosLiveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#ef4444',
  },
  sosBannerSubtitle: {
    fontSize: 11,
    lineHeight: 15,
  },
});
