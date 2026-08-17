package com.splitgo.repository;

import com.splitgo.entity.TripParticipant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TripParticipantRepository extends JpaRepository<TripParticipant, Long> {
    List<TripParticipant> findByTripId(Long tripId);
    List<TripParticipant> findByUserId(Long userId);
}
