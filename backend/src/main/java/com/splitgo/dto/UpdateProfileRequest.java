package com.splitgo.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public class UpdateProfileRequest {
  @Size(max = 120)
  public String fullName;

  @Email
  public String email;

  @Size(max = 30)
  public String phoneNumber;

  @Size(max = 128)
  public String upiId;

  @Size(max = 160)
  public String collegeName;

  @Size(max = 128)
  public String emergencyContact;

  public Boolean isStudentVerified;
}
