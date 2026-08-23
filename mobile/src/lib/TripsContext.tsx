import React, { createContext, useContext, useState, useEffect } from 'react';
import { Trip, fetchTrips, SAMPLE_TRIPS, UserProfile } from './api';

export interface JoinedTripInfo {
  tripId: number;
  tripTitle: string;
  source: string;
  destination: string;
  travelDate: string;
  travelTime: string;
  tripType: string;
  role: 'member' | 'creator';
  joinedAt: number;
}

interface TripsContextType {
  trips: Trip[];
  joinedTripIds: number[];
  joinedTrips: JoinedTripInfo[];
  joinTripById: (trip: Trip) => Promise<boolean>;
  addHostedTrip: (trip: Partial<Trip>) => void;
  refreshTrips: () => Promise<void>;
  isJoined: (tripId: number) => boolean;
}

const TripsContext = createContext<TripsContextType | undefined>(undefined);

export function TripsProvider({ children }: { children: React.ReactNode }) {
  const [trips, setTrips] = useState<Trip[]>(SAMPLE_TRIPS);
  // Default joined trips (starts empty or with 0 joined trips for a new session)
  const [joinedTripIds, setJoinedTripIds] = useState<number[]>([]);
  const [joinedTrips, setJoinedTrips] = useState<JoinedTripInfo[]>([]);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      const data = await fetchTrips();
      setTrips(data);
    } catch (e) {
      console.log('Failed to fetch trips:', e);
    }
  };

  const joinTripById = async (trip: Trip): Promise<boolean> => {
    if (!trip.id) return false;

    if (!joinedTripIds.includes(trip.id)) {
      setJoinedTripIds((prev) => [...prev, trip.id!]);
      setJoinedTrips((prev) => [
        ...prev,
        {
          tripId: trip.id!,
          tripTitle: trip.title,
          source: trip.source,
          destination: trip.destination,
          travelDate: trip.travelDate,
          travelTime: trip.travelTime,
          tripType: trip.tripType,
          role: 'member',
          joinedAt: Date.now(),
        },
      ]);
    }
    return true;
  };

  const addHostedTrip = (trip: Partial<Trip>) => {
    const newId = trip.id || Date.now();
    const newTrip: Trip = {
      ...trip,
      id: newId,
      status: 'Open',
      title: trip.title || 'My Campus Ride',
      source: trip.source || '',
      destination: trip.destination || '',
      travelDate: trip.travelDate || 'Today',
      travelTime: trip.travelTime || 'Now',
      tripType: trip.tripType || 'cab',
      seatsNeeded: trip.seatsNeeded || 2,
    };

    setTrips((prev) => [newTrip, ...prev]);
    setJoinedTripIds((prev) => [...prev, newId]);
    setJoinedTrips((prev) => [
      ...prev,
      {
        tripId: newId,
        tripTitle: newTrip.title,
        source: newTrip.source,
        destination: newTrip.destination,
        travelDate: newTrip.travelDate,
        travelTime: newTrip.travelTime,
        tripType: newTrip.tripType,
        role: 'creator',
        joinedAt: Date.now(),
      },
    ]);
  };

  const isJoined = (tripId: number) => joinedTripIds.includes(tripId);

  return (
    <TripsContext.Provider
      value={{
        trips,
        joinedTripIds,
        joinedTrips,
        joinTripById,
        addHostedTrip,
        refreshTrips: loadTrips,
        isJoined,
      }}
    >
      {children}
    </TripsContext.Provider>
  );
}

export function useTrips() {
  const context = useContext(TripsContext);
  if (!context) {
    throw new Error('useTrips must be used within a TripsProvider');
  }
  return context;
}
