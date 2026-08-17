import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable, Alert } from 'react-native';
import { fetchTrips, joinTrip, Trip } from '../lib/api';

export function BrowseTripsScreen({ currentUser }: { currentUser: any }) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      const data = await fetchTrips();
      setTrips(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (tripId: number) => {
    try {
      await joinTrip(tripId, currentUser.id);
      Alert.alert('Success', 'Joined trip!');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not join trip');
    }
  };

  if (loading) {
    return <Text style={{ color: '#fff', padding: 24 }}>Loading trips...</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Browse Trips</Text>
      <FlatList
        data={trips}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ gap: 16 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.details}>{item.source} → {item.destination}</Text>
            <Text style={styles.details}>{item.travelDate} at {item.travelTime}</Text>
            <Pressable style={styles.joinButton} onPress={() => handleJoin(item.id!)}>
              <Text style={styles.joinButtonText}>Join ({item.tripType})</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  headerTitle: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#1e293b',
    padding: 20,
    borderRadius: 16,
    gap: 8,
  },
  title: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '700',
  },
  details: {
    color: '#94a3b8',
    fontSize: 14,
  },
  joinButton: {
    backgroundColor: '#38bdf8',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  joinButtonText: {
    color: '#082f49',
    fontWeight: '700',
  },
});
