package com.splitgo.controller;

import com.splitgo.entity.FareData;
import com.splitgo.service.FareService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/trips/{tripId}/fares")
public class FareController {

    @Autowired
    private FareService fareService;

    @PostMapping
    public ResponseEntity<FareData> addFare(
            @PathVariable Long tripId,
            @RequestParam Long userId,
            @RequestParam BigDecimal amount,
            @RequestParam(required = false) String note) {
        return ResponseEntity.ok(fareService.addFare(tripId, userId, amount, note));
    }

    @GetMapping("/split")
    public ResponseEntity<Map<String, Object>> getFareSplit(@PathVariable Long tripId) {
        return ResponseEntity.ok(fareService.calculateSplit(tripId));
    }
}
