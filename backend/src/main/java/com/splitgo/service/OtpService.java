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
  private final Map<String, OtpChallenge> challenges = new ConcurrentHashMap<>();

  public OtpService(@Value("${app.otp.ttl-minutes:10}") long ttlMinutes) {
    this.ttl = Duration.ofMinutes(ttlMinutes);
  }

  public OtpChallenge issueOtp(String email, String displayName) {
    String code = String.format("%06d", RANDOM.nextInt(1_000_000));
    Instant expiresAt = Instant.now().plus(ttl);
    OtpChallenge challenge = new OtpChallenge(email, displayName, code, expiresAt);
    challenges.put(normalize(email), challenge);
    return challenge;
  }

  public boolean verifyOtp(String email, String code) {
    OtpChallenge challenge = challenges.get(normalize(email));
    if (challenge == null || challenge.expiresAt().isBefore(Instant.now())) {
      challenges.remove(normalize(email));
      return false;
    }
    boolean matches = challenge.code().equals(code);
    if (matches) {
      challenges.remove(normalize(email));
    }
    return matches;
  }

  public record OtpChallenge(String email, String displayName, String code, Instant expiresAt) {
  }

  private String normalize(String email) {
    return email.trim().toLowerCase();
  }
}
