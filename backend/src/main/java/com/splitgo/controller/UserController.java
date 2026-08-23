package com.splitgo.controller;

import com.splitgo.dto.ApiResponse;
import com.splitgo.dto.UpdateProfileRequest;
import com.splitgo.entity.User;
import com.splitgo.repository.UserRepository;
import jakarta.validation.Valid;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

  private final UserRepository userRepository;

  public UserController(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @GetMapping("/{id}")
  public ResponseEntity<ApiResponse<User>> getUser(@PathVariable Long id) {
    Optional<User> u = userRepository.findById(id);
    if (u.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    return ResponseEntity.ok(new ApiResponse<>(true, "User fetched", u.get()));
  }

  @PutMapping("/{id}")
  public ResponseEntity<ApiResponse<User>> updateUser(
      @PathVariable Long id, @Valid @RequestBody UpdateProfileRequest req) {
    Optional<User> ou = userRepository.findById(id);
    if (ou.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    User user = ou.get();
    if (req.fullName != null) user.setFullName(req.fullName);
    if (req.email != null) user.setEmail(req.email.trim().toLowerCase());
    if (req.phoneNumber != null) user.setPhoneNumber(req.phoneNumber);
    if (req.upiId != null) user.setUpiId(req.upiId);
    if (req.collegeName != null) user.setCollegeName(req.collegeName);
    if (req.emergencyContact != null) user.setEmergencyContact(req.emergencyContact);
    if (req.isStudentVerified != null) user.setIsStudentVerified(req.isStudentVerified);

    User saved = userRepository.save(user);
    return ResponseEntity.ok(new ApiResponse<>(true, "Profile updated", saved));
  }

  @PostMapping("/link")
  public ResponseEntity<ApiResponse<User>> linkExternalUid(@Valid @RequestBody com.splitgo.dto.LinkExternalRequest req) {
    var ou = userRepository.findById(req.userId);
    if (ou.isEmpty()) {
      return ResponseEntity.badRequest().body(new ApiResponse<>(false, "User not found", null));
    }
    User user = ou.get();
    user.setExternalUid(req.externalUid.trim());
    User saved = userRepository.save(user);
    return ResponseEntity.ok(new ApiResponse<>(true, "Linked external UID", saved));
  }

  @GetMapping("/by-external/{externalUid}")
  public ResponseEntity<ApiResponse<User>> getByExternal(@PathVariable String externalUid) {
    var ou = userRepository.findByExternalUid(externalUid);
    if (ou.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    return ResponseEntity.ok(new ApiResponse<>(true, "User fetched", ou.get()));
  }
}
