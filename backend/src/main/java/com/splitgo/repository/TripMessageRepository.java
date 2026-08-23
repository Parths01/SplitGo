package com.splitgo.repository;

import com.splitgo.entity.TripMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TripMessageRepository extends JpaRepository<TripMessage, Long> {
    List<TripMessage> findByTripIdOrderBySentAtAsc(Long tripId);
}
