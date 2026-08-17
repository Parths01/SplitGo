package com.splitgo.service;

import com.splitgo.entity.FareData;
import com.splitgo.entity.Trip;
import com.splitgo.entity.TripParticipant;
import com.splitgo.entity.User;
import com.splitgo.repository.FareDataRepository;
import com.splitgo.repository.TripParticipantRepository;
import com.splitgo.repository.TripRepository;
import com.splitgo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class FareService {

    @Autowired
    private FareDataRepository fareDataRepository;

    @Autowired
    private TripRepository tripRepository;

    @Autowired
    private TripParticipantRepository participantRepository;

    @Autowired
    private UserRepository userRepository;

    public FareData addFare(Long tripId, Long userId, BigDecimal amount, String note) {
        Trip trip = tripRepository.findById(tripId).orElseThrow(() -> new RuntimeException("Trip not found"));
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

        FareData fareData = new FareData();
        fareData.setTrip(trip);
        fareData.setPaidBy(user);
        fareData.setAmount(amount);
        fareData.setNote(note);

        return fareDataRepository.save(fareData);
    }

    public Map<String, Object> calculateSplit(Long tripId) {
        List<FareData> fares = fareDataRepository.findByTripId(tripId);
        List<TripParticipant> participants = participantRepository.findByTripId(tripId);

        if (participants.isEmpty()) {
            throw new RuntimeException("No participants in trip");
        }

        BigDecimal totalFare = fares.stream()
                .map(FareData::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal splitAmount = totalFare.divide(new BigDecimal(participants.size()), 2, RoundingMode.HALF_UP);

        Map<String, Object> result = new HashMap<>();
        result.put("totalFare", totalFare);
        result.put("numberOfParticipants", participants.size());
        result.put("splitAmountPerPerson", splitAmount);

        return result;
    }
}
