package com.splitgo.service;

import com.splitgo.entity.Trip;
import com.splitgo.entity.User;
import com.splitgo.repository.TripRepository;
import com.splitgo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TripService {

    @Autowired
    private TripRepository tripRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.splitgo.service.ConfigService configService;

    public Trip createTrip(Trip trip, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        trip.setCreatedBy(user);
        // set DB-driven defaults if not provided
        if (trip.getCurrencyCode() == null) {
            trip.setCurrencyCode(configService.get("default.currency", "INR"));
        }
        if (trip.getStatus() == null) {
            trip.setStatus(configService.get("default.trip.status", "Open"));
        }
        if (trip.getCreatedAt() == null) {
            trip.setCreatedAt(java.time.LocalDateTime.now());
        }
        return tripRepository.save(trip);
    }

    public List<Trip> getAllTrips() {
        return tripRepository.findAll();
    }

    public Trip getTripById(Long id) {
        return tripRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Trip not found"));
    }

    public List<Trip> searchTrips(String source, String destination) {
        return tripRepository.findBySourceAndDestination(source, destination);
    }
}
