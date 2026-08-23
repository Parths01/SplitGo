package com.splitgo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class LinkExternalRequest {
  @NotBlank
  public String externalUid;

  @NotNull
  public Long userId;
}
