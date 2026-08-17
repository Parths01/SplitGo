import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { createTrip } from '../lib/api';

export function PostTripScreen({ currentUser }: { currentUser: any }) {
  const navigation = useNavigation<any>();
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [travelTime, setTravelTime] = useState('');
  const [tripType, setTripType] = useState('cab');
  const [seatsNeeded, setSeatsNeeded] = useState('3');

  const handlePost = async () => {
    if (!title || !source || !destination || !travelDate || !travelTime) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    try {
      await createTrip({
        title,
        source,
        destination,
        travelDate,
        travelTime,
        tripType,
        seatsNeeded: parseInt(seatsNeeded, 10),
      }, currentUser.id);
      
      Alert.alert('Success', 'Trip posted successfully!');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', 'Could not post trip');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.headerTitle}>Post a Trip</Text>
      
      <TextInput style={styles.input} placeholder="Trip Title" placeholderTextColor="#64748b" value={title} onChangeText={setTitle} />
      <TextInput style={styles.input} placeholder="Source" placeholderTextColor="#64748b" value={source} onChangeText={setSource} />
      <TextInput style={styles.input} placeholder="Destination" placeholderTextColor="#64748b" value={destination} onChangeText={setDestination} />
      <TextInput style={styles.input} placeholder="Travel Date (YYYY-MM-DD)" placeholderTextColor="#64748b" value={travelDate} onChangeText={setTravelDate} />
      <TextInput style={styles.input} placeholder="Travel Time (HH:MM)" placeholderTextColor="#64748b" value={travelTime} onChangeText={setTravelTime} />
      <TextInput style={styles.input} placeholder="Trip Type (e.g. cab, auto)" placeholderTextColor="#64748b" value={tripType} onChangeText={setTripType} />
      <TextInput style={styles.input} placeholder="Seats Needed" placeholderTextColor="#64748b" keyboardType="numeric" value={seatsNeeded} onChangeText={setSeatsNeeded} />

      <Pressable style={styles.button} onPress={handlePost}>
        <Text style={styles.buttonText}>Post Trip</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 16,
  },
  headerTitle: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#38bdf8',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#082f49',
    fontWeight: '700',
    fontSize: 16,
  },
});
