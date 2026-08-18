import React, { useEffect, useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons, Feather, FontAwesome5 } from '@expo/vector-icons';
import { fetchTrips, joinTrip, Trip, UserProfile } from '../lib/api';

interface BrowseTripsScreenProps {
  currentUser?: UserProfile | null;
}

export function BrowseTripsScreen({ currentUser }: BrowseTripsScreenProps) {
  const navigation = useNavigation<any>();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [joinedTripIds, setJoinedTripIds] = useState<number[]>([]);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      const data = await fetchTrips();
      setTrips(data);
    } catch (err) {
      console.error('Failed to load trips:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTrips();
  };

  const handleJoin = async (trip: Trip) => {
    if (!trip.id) return;
    try {
      await joinTrip(trip.id, 1);
      setJoinedTripIds((prev) => [...prev, trip.id!]);
      Alert.alert('🎉 Joined Ride!', `You have joined "${trip.title}". You can coordinate pickup in the Chat tab.`, [
        { text: 'Open Chat', onPress: () => navigation.navigate('Chat', { tripId: String(trip.id), currentUser }) },
        { text: 'OK' },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not join trip.');
    }
  };

  const vehicleFilters = [
    { key: 'all', label: 'All Rides', icon: 'apps' },
    { key: 'cab', label: 'Cabs', icon: 'car' },
    { key: 'car', label: 'Carpool', icon: 'car-sport' },
    { key: 'auto', label: 'Auto', icon: 'bicycle' },
    { key: 'suv', label: 'SUV', icon: 'bus' },
  ];

  const filteredTrips = useMemo(() => {
    return trips.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.destination.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType =
        selectedType === 'all' ||
        (t.tripType && t.tripType.toLowerCase() === selectedType.toLowerCase());

      return matchesSearch && matchesType;
    });
  }, [trips, searchQuery, selectedType]);

  const getVehicleIcon = (type?: string) => {
    switch (type?.toLowerCase()) {
      case 'auto':
        return <MaterialCommunityIcons name="rickshaw" size={18} color="#fbbf24" />;
      case 'car':
        return <Ionicons name="car-sport" size={18} color="#34d399" />;
      case 'suv':
        return <Ionicons name="bus" size={18} color="#a78bfa" />;
      default:
        return <Ionicons name="car" size={18} color="#38bdf8" />;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Title & Subtitle */}
      <View style={styles.headerArea}>
        <View>
          <Text style={styles.title}>Explore Trips</Text>
          <Text style={styles.subtitle}>Verified campus carpools & ride splits</Text>
        </View>
        <TouchableOpacity
          style={styles.postBtnMini}
          onPress={() => navigation.navigate('Post')}
        >
          <Ionicons name="add" size={18} color="#082f49" />
          <Text style={styles.postBtnMiniText}>Host</Text>
        </TouchableOpacity>
      </View>

      {/* Search Input Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color="#64748b" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by route, college, airport..."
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

      {/* Filter Category Chips */}
      <View style={styles.filterScroll}>
        {vehicleFilters.map((filter) => {
          const isSelected = selectedType === filter.key;
          return (
            <TouchableOpacity
              key={filter.key}
              activeOpacity={0.8}
              style={[
                styles.filterChip,
                isSelected && styles.filterChipActive,
              ]}
              onPress={() => setSelectedType(filter.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  isSelected && styles.filterChipTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Trips Feed */}
      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#38bdf8" />
          <Text style={styles.loadingText}>Fetching available campus rides...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredTrips}
          keyExtractor={(item, index) => String(item.id || index)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#38bdf8"
              colors={['#38bdf8']}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="car-outline" size={36} color="#64748b" />
              </View>
              <Text style={styles.emptyTitle}>No rides found</Text>
              <Text style={styles.emptyDesc}>
                Try adjusting your search or be the first to host a ride!
              </Text>
              <TouchableOpacity
                style={styles.emptyHostBtn}
                onPress={() => navigation.navigate('Post')}
              >
                <Text style={styles.emptyHostBtnText}>+ Host a Ride Now</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => {
            const hasJoined = item.id ? joinedTripIds.includes(item.id) : false;

            return (
              <View style={styles.tripCard}>
                {/* Trip Card Header */}
                <View style={styles.cardHeader}>
                  <View style={styles.creatorRow}>
                    <View style={styles.creatorAvatar}>
                      <Text style={styles.creatorInitial}>
                        {(item.creatorName || item.title || 'S').charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View>
                      <View style={styles.creatorNameRow}>
                        <Text style={styles.creatorName}>
                          {item.creatorName || 'Student Host'}
                        </Text>
                        <Ionicons name="checkmark-circle" size={14} color="#34d399" />
                      </View>
                      <Text style={styles.postTime}>Verified Peer</Text>
                    </View>
                  </View>

                  <View style={styles.badgeRow}>
                    <View style={styles.vehicleBadge}>
                      {getVehicleIcon(item.tripType)}
                      <Text style={styles.vehicleBadgeText}>{item.tripType || 'cab'}</Text>
                    </View>
                    <View style={styles.statusPill}>
                      <View style={styles.statusDot} />
                      <Text style={styles.statusPillText}>{item.status || 'Open'}</Text>
                    </View>
                  </View>
                </View>

                {/* Trip Title & Description */}
                <View style={styles.titleSection}>
                  <Text style={styles.tripTitle}>{item.title}</Text>
                  {item.description && (
                    <Text style={styles.tripDesc} numberOfLines={2}>
                      {item.description}
                    </Text>
                  )}
                </View>

                {/* Route Visualizer Timeline */}
                <View style={styles.routeBox}>
                  <View style={styles.timelineCol}>
                    <View style={styles.originNode} />
                    <View style={styles.timelineBar} />
                    <View style={styles.destNode} />
                  </View>
                  <View style={styles.routeLocations}>
                    <View style={styles.routeStop}>
                      <Text style={styles.stopLabel}>FROM</Text>
                      <Text style={styles.stopText} numberOfLines={1}>
                        {item.source}
                      </Text>
                    </View>
                    <View style={styles.routeStop}>
                      <Text style={styles.stopLabel}>TO</Text>
                      <Text style={styles.stopText} numberOfLines={1}>
                        {item.destination}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Metadata Pills (Date, Time, Seats, Est Fare) */}
                <View style={styles.metaRow}>
                  <View style={styles.metaChip}>
                    <Ionicons name="calendar-outline" size={13} color="#38bdf8" />
                    <Text style={styles.metaChipText}>{item.travelDate}</Text>
                  </View>

                  <View style={styles.metaChip}>
                    <Ionicons name="time-outline" size={13} color="#38bdf8" />
                    <Text style={styles.metaChipText}>{item.travelTime}</Text>
                  </View>

                  <View style={styles.metaChip}>
                    <Ionicons name="people-outline" size={13} color="#34d399" />
                    <Text style={styles.metaChipText}>
                      {item.seatsNeeded || 2} seats left
                    </Text>
                  </View>
                </View>

                {/* Card Footer Actions */}
                <View style={styles.cardFooter}>
                  <View style={styles.fareInfo}>
                    <Text style={styles.fareEstLabel}>Est. Share</Text>
                    <Text style={styles.fareAmount}>
                      ₹{item.estimatedFare || 150}
                      <Text style={styles.fareUnit}> / person</Text>
                    </Text>
                  </View>

                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.chatBtn}
                      onPress={() =>
                        navigation.navigate('Chat', {
                          tripId: String(item.id || '1'),
                          currentUser,
                        })
                      }
                    >
                      <Ionicons name="chatbubble-outline" size={18} color="#38bdf8" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.joinBtn, hasJoined && styles.joinedBtn]}
                      onPress={() => handleJoin(item)}
                      disabled={hasJoined}
                    >
                      <Text style={[styles.joinBtnText, hasJoined && styles.joinedBtnText]}>
                        {hasJoined ? 'Joined ✓' : 'Join Pool →'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070b14',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  headerArea: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  postBtnMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#38bdf8',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  postBtnMiniText: {
    color: '#082f49',
    fontSize: 13,
    fontWeight: '800',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0f172a',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
  },
  filterScroll: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  filterChipActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderColor: '#38bdf8',
  },
  filterChipText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
  },
  filterChipTextActive: {
    color: '#38bdf8',
  },
  listContent: {
    gap: 14,
    paddingBottom: 24,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 36,
    gap: 10,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '800',
  },
  emptyDesc: {
    color: '#64748b',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyHostBtn: {
    backgroundColor: '#38bdf8',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 999,
    marginTop: 8,
  },
  emptyHostBtnText: {
    color: '#082f49',
    fontSize: 13,
    fontWeight: '800',
  },
  tripCard: {
    backgroundColor: '#0d1527',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  creatorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorInitial: {
    color: '#38bdf8',
    fontSize: 15,
    fontWeight: '800',
  },
  creatorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  creatorName: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '800',
  },
  postTime: {
    color: '#64748b',
    fontSize: 11,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  vehicleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  vehicleBadgeText: {
    color: '#e2e8f0',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  statusPillText: {
    color: '#6ee7b7',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  titleSection: {
    gap: 4,
  },
  tripTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  tripDesc: {
    color: '#94a3b8',
    fontSize: 12,
    lineHeight: 17,
  },
  routeBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(2, 6, 23, 0.6)',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    gap: 12,
  },
  timelineCol: {
    alignItems: 'center',
    paddingVertical: 4,
    gap: 2,
  },
  originNode: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
  },
  timelineBar: {
    width: 2,
    height: 24,
    backgroundColor: '#334155',
  },
  destNode: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
  },
  routeLocations: {
    flex: 1,
    gap: 10,
  },
  routeStop: {
    gap: 1,
  },
  stopLabel: {
    color: '#64748b',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  stopText: {
    color: '#f1f5f9',
    fontSize: 13,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  metaChipText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  fareInfo: {
    gap: 1,
  },
  fareEstLabel: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  fareAmount: {
    color: '#34d399',
    fontSize: 16,
    fontWeight: '900',
  },
  fareUnit: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chatBtn: {
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  joinBtn: {
    backgroundColor: '#38bdf8',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  joinedBtn: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderWidth: 1,
    borderColor: '#34d399',
    shadowOpacity: 0,
    elevation: 0,
  },
  joinBtnText: {
    color: '#082f49',
    fontSize: 13,
    fontWeight: '800',
  },
  joinedBtnText: {
    color: '#34d399',
  },
});
