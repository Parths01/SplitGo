package com.splitgo.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record SendOtpRequest(
    @Email @NotBlank String email,
    @NotBlank String displayName) {
}
