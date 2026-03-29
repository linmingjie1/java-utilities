package com.example.property.security;

import java.time.Instant;

public interface TokenStore {
    void save(Long userId, String token, Instant expiresAt);
    boolean valid(Long userId, String token);
    void remove(Long userId);
}
