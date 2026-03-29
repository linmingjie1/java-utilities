package com.example.property.security;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
@Profile("test")
public class InMemoryTokenStore implements TokenStore {

    private final Map<Long, StoredToken> refreshTokens = new ConcurrentHashMap<>();

    @Override
    public void save(Long userId, String token, Instant expiresAt) {
        refreshTokens.put(userId, new StoredToken(token, expiresAt));
    }

    @Override
    public boolean valid(Long userId, String token) {
        StoredToken storedToken = refreshTokens.get(userId);
        if (storedToken == null || storedToken.expiresAt().isBefore(Instant.now())) {
            refreshTokens.remove(userId);
            return false;
        }
        return storedToken.token().equals(token);
    }

    @Override
    public void remove(Long userId) {
        refreshTokens.remove(userId);
    }

    private record StoredToken(String token, Instant expiresAt) {
    }
}
