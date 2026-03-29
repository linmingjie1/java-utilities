package com.example.property.security;

import java.util.List;

public record CurrentUser(
    Long id,
    String username,
    String email,
    String phone,
    String nickname,
    Integer status,
    List<String> roles,
    List<String> permissions
) {
}
