package com.example.property.security;

import org.springframework.context.annotation.Profile;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Objects;

@Component
@Profile("!test")
public class RedisTokenStore implements TokenStore {

    private final StringRedisTemplate stringRedisTemplate;

    public RedisTokenStore(StringRedisTemplate stringRedisTemplate) {
        this.stringRedisTemplate = stringRedisTemplate;
    }

    @Override
    public void save(Long userId, String token, Instant expiresAt) {
        Duration ttl = Duration.between(Instant.now(), expiresAt);
        stringRedisTemplate.opsForValue().set(key(userId), token, ttl.isNegative() ? Duration.ZERO : ttl);
    }

    @Override
    public boolean valid(Long userId, String token) {
        return Objects.equals(stringRedisTemplate.opsForValue().get(key(userId)), token);
    }

    @Override
    public void remove(Long userId) {
        stringRedisTemplate.delete(key(userId));
    }

    private String key(Long userId) {
        return "refresh_token:" + userId;
    }
}
