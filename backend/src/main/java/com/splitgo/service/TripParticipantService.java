package com.splitgo.service;

import com.splitgo.entity.Trip;
import com.splitgo.entity.TripParticipant;
import com.splitgo.entity.User;
import com.splitgo.repository.TripParticipantRepository;
import com.splitgo.repository.TripRepository;
import com.splitgo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TripParticipantService {

    @Autowired
    private TripParticipantRepository tripParticipantRepository;

    @Autowired
    private TripRepository tripRepository;

    @Autowired
    private UserRepository userRepository;

    public TripParticipant joinTrip(Long tripId, Long userId) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if full
        List<TripParticipant> participants = tripParticipantRepository.findByTripId(tripId);
        if (trip.getSeatsNeeded() != null && participants.size() >= trip.getSeatsNeeded()) {
            throw new RuntimeException("Trip is already full");
        }

        TripParticipant participant = new TripParticipant();
        participant.setTrip(trip);
        participant.setUser(user);
        participant.setParticipantRole("member");

        return tripParticipantRepository.save(participant);
    }

    public List<TripParticipant> getParticipantsForTrip(Long tripId) {
        return tripParticipantRepository.findByTripId(tripId);
    }
}
