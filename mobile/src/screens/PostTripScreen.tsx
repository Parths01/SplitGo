import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { createTrip, UserProfile } from '../lib/api';
import { useTrips } from '../lib/TripsContext';
import { useTheme } from '../lib/ThemeContext';

interface PostTripScreenProps {
  currentUser?: UserProfile | null;
}

export function PostTripScreen({ currentUser }: PostTripScreenProps) {
  const navigation = useNavigation<any>();
  const { addHostedTrip } = useTrips();
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [travelDate, setTravelDate] = useState('Tomorrow');
  const [travelTime, setTravelTime] = useState('08:00 AM');
  const [tripType, setTripType] = useState('cab');
  const [seatsNeeded, setSeatsNeeded] = useState(3);
  const [totalFare, setTotalFare] = useState('600');
  const [submitting, setSubmitting] = useState(false);

  const vehicleOptions = [
    { type: 'cab', label: 'Cab / Uber', icon: 'car', color: '#38bdf8' },
    { type: 'car', label: 'Carpool', icon: 'car-sport', color: '#34d399' },
    { type: 'auto', label: 'Auto Rickshaw', icon: 'bicycle', color: '#fbbf24' },
    { type: 'suv', label: 'SUV / XL', icon: 'bus', color: '#a78bfa' },
  ];

  const sourcePresets = ['MIT-WPU Campus', 'Kothrud Stand', 'Pune Station', 'Wakad Chowk'];
  const destPresets = ['Pune Airport (PNQ)', 'Hinjawadi Phase 1', 'Phoenix Mall', 'Lonavala'];

  const perPersonSplit = Math.round((parseInt(totalFare || '0', 10) || 0) / (seatsNeeded + 1));

  const handlePost = async () => {
    if (!title.trim() || !source.trim() || !destination.trim()) {
      Alert.alert('Missing Info', 'Please provide a trip title, pickup, and drop location.');
      return;
    }

      setSubmitting(true);
    try {
      const tripData = {
        title: title.trim(),
        source: source.trim(),
        destination: destination.trim(),
        travelDate: travelDate.trim(),
        travelTime: travelTime.trim(),
        tripType,
        seatsNeeded,
        estimatedFare: perPersonSplit,
        creatorName: currentUser?.displayName || 'Student',
      };
      const userId = currentUser?.uid ? Number(currentUser.uid) : undefined;
      if (!userId) {
        Alert.alert('Login required', 'Please sign in before hosting a trip.');
        setSubmitting(false);
        return;
      }

      const created = await createTrip(tripData, userId);
      addHostedTrip({ ...tripData, id: created.id || Date.now() });

      Alert.alert('🎉 Ride Published & Chat Created!', 'Your ride is live and its private trip chat is ready in the Chat tab.', [
        {
          text: 'Open Trip Chat 💬',
          onPress: () => navigation.navigate('Chat', { tripId: created.id || Date.now(), currentUser }),
        },
        {
          text: 'View in Browse',
          onPress: () => navigation.navigate('Browse'),
        },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not post trip. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bgPrimary }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header Title */}
        <View style={styles.headerBox}>
          <Text style={styles.headerTitle}>Host a Ride Pool</Text>
          <Text style={styles.headerSubtitle}>
            Share empty seats in your cab or car, split tolls, and save together.
          </Text>
        </View>

        {/* Vehicle Selection Chips */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>VEHICLE TYPE</Text>
          <View style={styles.vehicleGrid}>
            {vehicleOptions.map((v) => {
              const isSelected = tripType === v.type;
              return (
                <TouchableOpacity
                  key={v.type}
                  activeOpacity={0.8}
                  style={[
                    styles.vehicleCard,
                    isSelected && {
                      borderColor: v.color,
                      backgroundColor: 'rgba(56, 189, 248, 0.12)',
                    },
                  ]}
                  onPress={() => setTripType(v.type)}
                >
                  <Ionicons
                    name={v.icon as any}
                    size={22}
                    color={isSelected ? v.color : '#64748b'}
                  />
                  <Text
                    style={[
                      styles.vehicleCardText,
                      isSelected && { color: '#ffffff', fontWeight: '800' },
                    ]}
                  >
                    {v.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Trip Title */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>TRIP TITLE / PURPOSE</Text>
          <View style={styles.inputBox}>
            <Ionicons name="bookmark-outline" size={18} color="#38bdf8" />
            <TextInput
              style={styles.inputField}
              placeholder="e.g. Pune Airport Uber XL early morning"
              placeholderTextColor="#64748b"
              value={title}
              onChangeText={setTitle}
            />
          </View>
        </View>

        {/* Route: Source and Destination */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ROUTE DETAILS</Text>
          <View style={styles.routeCard}>
            <View style={styles.routeInputRow}>
              <View style={styles.originCircle} />
              <TextInput
                style={styles.routeInput}
                placeholder="Pickup Location (e.g. MIT-WPU Gate 2)"
                placeholderTextColor="#64748b"
                value={source}
                onChangeText={setSource}
              />
            </View>

            {/* Presets */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetRow}>
              {sourcePresets.map((p) => (
                <TouchableOpacity
                  key={p}
                  style={styles.presetChip}
                  onPress={() => setSource(p)}
                >
                  <Text style={styles.presetChipText}>{p}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.routeDivider} />

            <View style={styles.routeInputRow}>
              <View style={styles.destCircle} />
              <TextInput
                style={styles.routeInput}
                placeholder="Drop Location (e.g. Pune Airport)"
                placeholderTextColor="#64748b"
                value={destination}
                onChangeText={setDestination}
              />
            </View>

            {/* Presets */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetRow}>
              {destPresets.map((p) => (
                <TouchableOpacity
                  key={p}
                  style={styles.presetChip}
                  onPress={() => setDestination(p)}
                >
                  <Text style={styles.presetChipText}>{p}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* Timing & Seats Grid */}
        <View style={styles.rowGrid}>
          {/* Date */}
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={styles.sectionLabel}>DATE</Text>
            <View style={styles.inputBox}>
              <Ionicons name="calendar-outline" size={16} color="#38bdf8" />
              <TextInput
                style={styles.inputField}
                placeholder="Tomorrow"
                placeholderTextColor="#64748b"
                value={travelDate}
                onChangeText={setTravelDate}
              />
            </View>
          </View>

          {/* Time */}
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={styles.sectionLabel}>TIME</Text>
            <View style={styles.inputBox}>
              <Ionicons name="time-outline" size={16} color="#38bdf8" />
              <TextInput
                style={styles.inputField}
                placeholder="08:00 AM"
                placeholderTextColor="#64748b"
                value={travelTime}
                onChangeText={setTravelTime}
              />
            </View>
          </View>
        </View>

        {/* Available Seats Stepper & Fare Estimation */}
        <View style={styles.rowGrid}>
          {/* Seats Stepper */}
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={styles.sectionLabel}>SEATS OPEN</Text>
            <View style={styles.stepperContainer}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => setSeatsNeeded((prev) => Math.max(1, prev - 1))}
              >
                <Ionicons name="remove" size={18} color="#ffffff" />
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{seatsNeeded}</Text>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => setSeatsNeeded((prev) => Math.min(6, prev + 1))}
              >
                <Ionicons name="add" size={18} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Est Total Fare */}
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={styles.sectionLabel}>EST. TOTAL FARE (₹)</Text>
            <View style={styles.inputBox}>
              <Text style={styles.currencyPrefix}>₹</Text>
              <TextInput
                style={styles.inputField}
                keyboardType="numeric"
                placeholder="600"
                placeholderTextColor="#64748b"
                value={totalFare}
                onChangeText={setTotalFare}
              />
            </View>
          </View>
        </View>

        {/* Live Fare Split Preview Box */}
        <View style={styles.splitPreviewBox}>
          <View style={styles.splitIconCircle}>
            <Ionicons name="sparkles" size={18} color="#38bdf8" />
          </View>
          <View style={styles.splitPreviewCol}>
            <Text style={styles.splitPreviewLabel}>FAIR SPLIT CALCULATION</Text>
            <Text style={styles.splitPreviewAmount}>
              ₹{perPersonSplit} <Text style={styles.splitPreviewSub}>per passenger ({seatsNeeded + 1} people)</Text>
            </Text>
          </View>
        </View>

        {/* Publish Button */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.publishBtn, submitting && { opacity: 0.6 }]}
          onPress={handlePost}
          disabled={submitting}
        >
          <Ionicons name="paper-plane" size={18} color="#082f49" />
          <Text style={styles.publishBtnText}>
            {submitting ? 'Publishing Pool...' : 'Publish Ride Pool →'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070b14',
  },
  scrollContent: {
    padding: 18,
    gap: 16,
    paddingBottom: 40,
  },
  headerBox: {
    gap: 4,
    marginBottom: 4,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 18,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  vehicleGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  vehicleCard: {
    flex: 1,
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  vehicleCardText: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0f172a',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  inputField: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  currencyPrefix: {
    color: '#34d399',
    fontSize: 16,
    fontWeight: '800',
  },
  routeCard: {
    backgroundColor: '#0f172a',
    borderRadius: 18,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  routeInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  originCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10b981',
  },
  destCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ef4444',
  },
  routeInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
    paddingVertical: 4,
  },
  routeDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    marginVertical: 4,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 2,
  },
  presetChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginRight: 6,
  },
  presetChipText: {
    color: '#94a3b8',
    fontSize: 11,
  },
  rowGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  stepperBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
  },
  splitPreviewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  splitIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  splitPreviewCol: {
    flex: 1,
  },
  splitPreviewLabel: {
    color: '#38bdf8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  splitPreviewAmount: {
    color: '#34d399',
    fontSize: 17,
    fontWeight: '900',
  },
  splitPreviewSub: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '400',
  },
  publishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#38bdf8',
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 4,
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 4,
  },
  publishBtnText: {
    color: '#082f49',
    fontSize: 16,
    fontWeight: '800',
  },
});
