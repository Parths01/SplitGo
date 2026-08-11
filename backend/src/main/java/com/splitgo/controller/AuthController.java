package com.splitgo.controller;

import com.splitgo.dto.ApiResponse;
import com.splitgo.dto.SendOtpRequest;
import com.splitgo.dto.VerifyOtpRequest;
import com.splitgo.service.OtpService;
import jakarta.validation.Valid;
import java.time.Instant;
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

  public AuthController(OtpService otpService) {
    this.otpService = otpService;
  }

  @PostMapping("/request-otp")
  public ResponseEntity<ApiResponse<Map<String, Object>>> requestOtp(
      @Valid @RequestBody SendOtpRequest request) {
    OtpService.OtpChallenge challenge = otpService.issueOtp(request.email(), request.displayName());
    return ResponseEntity.ok(
        new ApiResponse<>(
            true,
            "Mock OTP generated for demo login.",
            Map.of(
                "email", challenge.email(),
                "displayName", challenge.displayName(),
                "otpCode", challenge.code(),
                "expiresAt", challenge.expiresAt().toString())));
  }

  @PostMapping("/verify-otp")
  public ResponseEntity<ApiResponse<Map<String, Object>>> verifyOtp(
      @Valid @RequestBody VerifyOtpRequest request) {
    boolean verified = otpService.verifyOtp(request.email(), request.otpCode());
    if (!verified) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
          .body(new ApiResponse<>(false, "OTP is invalid or expired.", Map.of("verified", false)));
    }
    return ResponseEntity.ok(
        new ApiResponse<>(
            true,
            "OTP verified successfully.",
            Map.of(
                "verified", true,
                "token", "demo-session-token",
                "issuedAt", Instant.now().toString())));
  }
}
