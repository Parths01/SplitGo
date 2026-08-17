package com.splitgo.repository;

import com.splitgo.entity.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TripRepository extends JpaRepository<Trip, Long> {
    List<Trip> findBySourceAndDestination(String source, String destination);
    List<Trip> findByStatus(String status);
}
