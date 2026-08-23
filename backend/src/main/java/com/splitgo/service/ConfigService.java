package com.splitgo.service;

import com.splitgo.entity.ConfigEntry;
import com.splitgo.repository.ConfigRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ConfigService {

    @Autowired
    private ConfigRepository configRepository;

    private final Map<String, String> cache = new ConcurrentHashMap<>();

    @PostConstruct
    public void load() {
        List<ConfigEntry> all = configRepository.findAll();
        for (ConfigEntry e : all) {
            cache.put(e.getKey(), e.getValue());
        }
    }

    public String get(String key, String defaultValue) {
        return cache.getOrDefault(key, defaultValue);
    }

    public Map<String, String> getAll() {
        return Collections.unmodifiableMap(new HashMap<>(cache));
    }

}
