package com.splitgo.controller;

import com.splitgo.entity.TripMessage;
import com.splitgo.repository.TripMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/trips/{tripId}/messages")
public class MessageController {

    @Autowired
    private TripMessageRepository messageRepository;

    @GetMapping
    public ResponseEntity<List<TripMessage>> getTripMessages(@PathVariable Long tripId) {
        List<TripMessage> messages = messageRepository.findByTripIdOrderBySentAtAsc(tripId);
        return ResponseEntity.ok(messages);
    }

    @PostMapping
    public ResponseEntity<TripMessage> sendMessage(
            @PathVariable Long tripId,
            @RequestBody Map<String, String> payload) {
        
        String senderName = payload.getOrDefault("senderName", "Student");
        String messageText = payload.getOrDefault("messageText", "");

        if (messageText.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        TripMessage msg = new TripMessage();
        msg.setTripId(tripId);
        msg.setSenderName(senderName.trim());
        msg.setMessageText(messageText.trim());
        msg.setSentAt(LocalDateTime.now());

        TripMessage saved = messageRepository.save(msg);
        return ResponseEntity.ok(saved);
    }
}
