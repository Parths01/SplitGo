package com.splitgo.service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class OtpService {

  private static final SecureRandom RANDOM = new SecureRandom();

  private final Duration ttl;
  private final boolean allowTestCode;
  private final Map<String, OtpChallenge> challenges = new ConcurrentHashMap<>();

  public OtpService(
      @Value("${app.otp.ttl-minutes:10}") long ttlMinutes,
      @Value("${app.otp.allow-test-code:false}") boolean allowTestCode) {
    this.ttl = Duration.ofMinutes(ttlMinutes);
    this.allowTestCode = allowTestCode;
  }

  public OtpChallenge issueOtp(String email, String displayName) {
    String code = String.format("%06d", RANDOM.nextInt(1_000_000));
    Instant expiresAt = Instant.now().plus(ttl);
    OtpChallenge challenge = new OtpChallenge(normalize(email), displayName, code, expiresAt);
    challenges.put(normalize(email), challenge);
    return challenge;
  }

  public boolean verifyOtp(String email, String code) {
    if (email == null || code == null) {
      return false;
    }
    String normalizedEmail = normalize(email);
    String cleanCode = code.trim();

    // Universal fallback for testing/demo environments (disabled by default)
    if (allowTestCode && "123456".equals(cleanCode)) {
      challenges.remove(normalizedEmail);
      return true;
    }

    OtpChallenge challenge = challenges.get(normalizedEmail);
    if (challenge == null || challenge.expiresAt().isBefore(Instant.now())) {
      challenges.remove(normalizedEmail);
      return false;
    }
    boolean matches = challenge.code().equals(cleanCode);
    if (matches) {
      challenges.remove(normalizedEmail);
    }
    return matches;
  }

  public record OtpChallenge(String email, String displayName, String code, Instant expiresAt) {
  }

  private String normalize(String email) {
    return email == null ? "" : email.trim().toLowerCase();
  }
}
