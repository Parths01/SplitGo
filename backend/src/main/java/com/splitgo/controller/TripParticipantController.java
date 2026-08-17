package com.splitgo.controller;

import com.splitgo.entity.TripParticipant;
import com.splitgo.service.TripParticipantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips/{tripId}/participants")
public class TripParticipantController {

    @Autowired
    private TripParticipantService participantService;

    @PostMapping
    public ResponseEntity<TripParticipant> joinTrip(@PathVariable Long tripId, @RequestParam Long userId) {
        return ResponseEntity.ok(participantService.joinTrip(tripId, userId));
    }

    @GetMapping
    public ResponseEntity<List<TripParticipant>> getParticipants(@PathVariable Long tripId) {
        return ResponseEntity.ok(participantService.getParticipantsForTrip(tripId));
    }
}
