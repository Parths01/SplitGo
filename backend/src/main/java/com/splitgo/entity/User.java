package com.splitgo.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(length = 30)
    private String phoneNumber;

    @Column(length = 128)
    private String upiId;

    @Column(length = 160)
    private String collegeName;

    @Column(length = 128)
    private String emergencyContact;

    @Column(nullable = false)
    private Boolean isStudentVerified = false;

    @Column(length = 128, unique = true)
    private String externalUid;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
