package com.splitgo.repository;

import com.splitgo.entity.FareData;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FareDataRepository extends JpaRepository<FareData, Long> {
    List<FareData> findByTripId(Long tripId);
}
