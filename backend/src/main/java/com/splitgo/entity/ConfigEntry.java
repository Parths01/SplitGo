package com.splitgo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "app_config")
@Data
public class ConfigEntry {
    @Id
    @Column(name = "config_key", nullable = false)
    private String key;

    @Column(name = "config_value")
    private String value;
}
