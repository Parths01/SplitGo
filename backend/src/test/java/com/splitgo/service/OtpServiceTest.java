package com.splitgo.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class OtpServiceTest {

    private OtpService otpService;

    @BeforeEach
    public void setup() {
        otpService = new OtpService(10L, false);
    }

    @Test
    public void testIssueAndVerifyOtp() {
        String email = "student@mitwpu.edu.in";
        String displayName = "Parth";

        OtpService.OtpChallenge challenge = otpService.issueOtp(email, displayName);
        assertNotNull(challenge);
        assertEquals(email, challenge.email());
        assertEquals(6, challenge.code().length());

        // Verification with wrong code should fail
        assertFalse(otpService.verifyOtp(email, "000000"));

        // Verification with correct code should succeed
        // Issue again since first fail may or may not retain depending on match
        OtpService.OtpChallenge validChallenge = otpService.issueOtp(email, displayName);
        assertTrue(otpService.verifyOtp(email, validChallenge.code()));

        // Second verification should fail as OTP is single-use
        assertFalse(otpService.verifyOtp(email, validChallenge.code()));
    }
}
