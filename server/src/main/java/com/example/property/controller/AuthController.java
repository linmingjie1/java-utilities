package com.example.property.controller;

import com.example.property.common.ApiResponse;
import com.example.property.security.CurrentUser;
import com.example.property.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ApiResponse<Map<String, Object>> login(@RequestBody Map<String, Object> payload, HttpServletRequest request) {
        return ApiResponse.success(authService.login(String.valueOf(payload.get("account")), String.valueOf(payload.get("password")), request));
    }

    @PostMapping("/register")
    public ApiResponse<Map<String, Object>> register(@RequestBody Map<String, Object> payload) {
        return ApiResponse.success(authService.register(payload));
    }

    @PostMapping("/refresh")
    public ApiResponse<Map<String, Object>> refresh(@RequestBody Map<String, Object> payload) {
        return ApiResponse.success(authService.refresh(String.valueOf(payload.get("refresh_token"))));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@AuthenticationPrincipal CurrentUser currentUser) {
        authService.logout(currentUser);
        return ApiResponse.success();
    }

    @GetMapping("/me")
    public ApiResponse<CurrentUser> me(@AuthenticationPrincipal CurrentUser currentUser) {
        return ApiResponse.success(authService.me(currentUser));
    }
}
