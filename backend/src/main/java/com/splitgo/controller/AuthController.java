package com.splitgo.controller;

import com.splitgo.dto.ApiResponse;
import com.splitgo.dto.SendOtpRequest;
import com.splitgo.dto.VerifyOtpRequest;
import com.splitgo.entity.User;
import com.splitgo.repository.UserRepository;
import com.splitgo.service.OtpService;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.UUID;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final OtpService otpService;
  private final UserRepository userRepository;

  public AuthController(OtpService otpService, UserRepository userRepository) {
    this.otpService = otpService;
    this.userRepository = userRepository;
  }

  @PostMapping("/request-otp")
  public ResponseEntity<ApiResponse<Map<String, Object>>> requestOtp(
      @Valid @RequestBody SendOtpRequest request) {
    OtpService.OtpChallenge challenge = otpService.issueOtp(request.email(), request.displayName());
    
    Map<String, Object> data = new HashMap<>();
    data.put("email", challenge.email());
    data.put("displayName", challenge.displayName());
    data.put("otpCode", challenge.code());
    data.put("expiresAt", challenge.expiresAt().toString());

    return ResponseEntity.ok(
        new ApiResponse<>(
            true,
            "Verification OTP sent to student email.",
            data));
  }

  @PostMapping("/verify-otp")
  public ResponseEntity<ApiResponse<Map<String, Object>>> verifyOtp(
      @Valid @RequestBody VerifyOtpRequest request) {
    boolean verified = otpService.verifyOtp(request.email(), request.otpCode());
    if (!verified) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
          .body(new ApiResponse<>(false, "OTP is invalid or expired.", Map.of("verified", false)));
    }

    // Ensure student record exists in database
    String normalizedEmail = request.email().trim().toLowerCase();
    User user = userRepository.findByEmail(normalizedEmail).orElseGet(() -> {
      User newUser = new User();
      newUser.setEmail(normalizedEmail);
      newUser.setFullName(request.email().split("@")[0]);
      newUser.setCreatedAt(LocalDateTime.now());
      return userRepository.save(newUser);
    });

    Map<String, Object> data = new HashMap<>();
    data.put("verified", true);
    data.put("userId", user.getId());
    data.put("token", UUID.randomUUID().toString());
    data.put("issuedAt", Instant.now().toString());

    return ResponseEntity.ok(
        new ApiResponse<>(
            true,
            "OTP verified successfully.",
            data));
  }
}