package com.example.property.service;

import com.example.property.common.BusinessException;
import com.example.property.entity.LoginLog;
import com.example.property.entity.Role;
import com.example.property.entity.User;
import com.example.property.entity.UserRole;
import com.example.property.mapper.*;
import com.example.property.security.CurrentUser;
import com.example.property.security.JwtService;
import com.example.property.security.TokenStore;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final UserRoleRepository userRoleRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final LoginLogRepository loginLogRepository;
    private final SystemConfigRepository systemConfigRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TokenStore tokenStore;

    @Value("${app.jwt.access-seconds}")
    private long accessSeconds;
    @Value("${app.jwt.refresh-seconds}")
    private long refreshSeconds;

    public Map<String, Object> login(String account, String password, HttpServletRequest request) {
        User user = findUserByAccount(account).orElseThrow(() -> loginFailure(account, "账号或密码错误", request));
        if (!Objects.equals(user.getStatus(), 1) || user.getDeletedAt() != null) {
            throw loginFailure(account, "账号已禁用", request);
        }
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw loginFailure(account, "账号或密码错误", request);
        }
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);
        logLogin(user.getId(), account, 1, null, request);
        return buildSession(user);
    }

    public Map<String, Object> register(Map<String, Object> payload) {
        boolean openRegister = Boolean.parseBoolean(systemConfigRepository.findByConfigKey("system.register.enabled")
            .map(config -> config.getConfigValue())
            .orElse("false"));
        if (!openRegister) {
            throw new BusinessException("当前未开启开放注册");
        }
        User user = new User();
        user.setUsername(requireString(payload, "username"));
        user.setPasswordHash(passwordEncoder.encode(requireString(payload, "password")));
        user.setEmail((String) payload.get("email"));
        user.setPhone((String) payload.get("phone"));
        user.setNickname((String) payload.getOrDefault("nickname", payload.get("username")));
        user.setStatus(1);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        validateUserUnique(user, null);
        User saved = userRepository.save(user);
        assignRoles(saved.getId(), List.of(roleRepository.findByRoleCode("resident").orElseThrow().getId()));
        return buildSession(saved);
    }

    public Map<String, Object> refresh(String refreshToken) {
        Claims claims = jwtService.parse(refreshToken);
        Long userId = claims.get("uid", Long.class);
        if (!tokenStore.valid(userId, refreshToken)) {
            throw new BusinessException("刷新令牌无效");
        }
        User user = userRepository.findById(userId).orElseThrow(() -> new BusinessException("用户不存在"));
        return buildSession(user);
    }

    public void logout(CurrentUser currentUser) {
        tokenStore.remove(currentUser.id());
    }

    public CurrentUser loadCurrentUser(Long userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new BusinessException("用户不存在"));
        return buildCurrentUser(user);
    }

    public CurrentUser me(CurrentUser currentUser) {
        return loadCurrentUser(currentUser.id());
    }

    public Optional<User> findUserByAccount(String account) {
        return userRepository.findByUsernameAndDeletedAtIsNull(account)
            .or(() -> userRepository.findByEmailAndDeletedAtIsNull(account))
            .or(() -> userRepository.findByPhoneAndDeletedAtIsNull(account));
    }

    public void assignRoles(Long userId, List<Long> roleIds) {
        userRoleRepository.deleteByUserId(userId);
        LocalDateTime now = LocalDateTime.now();
        roleIds.stream().distinct().forEach(roleId -> {
            UserRole userRole = new UserRole();
            userRole.setUserId(userId);
            userRole.setRoleId(roleId);
            userRole.setCreatedAt(now);
            userRoleRepository.save(userRole);
        });
    }

    public void validateUserUnique(User user, Long ignoreId) {
        userRepository.findByDeletedAtIsNull().forEach(existing -> {
            if (ignoreId != null && existing.getId().equals(ignoreId)) {
                return;
            }
            if (Objects.equals(existing.getUsername(), user.getUsername())) {
                throw new BusinessException("用户名已存在");
            }
            if (user.getEmail() != null && !user.getEmail().isBlank() && Objects.equals(existing.getEmail(), user.getEmail())) {
                throw new BusinessException("邮箱已存在");
            }
            if (user.getPhone() != null && !user.getPhone().isBlank() && Objects.equals(existing.getPhone(), user.getPhone())) {
                throw new BusinessException("手机号已存在");
            }
        });
    }

    private Map<String, Object> buildSession(User user) {
        CurrentUser currentUser = buildCurrentUser(user);
        String accessToken = jwtService.generateToken(user.getId(), user.getUsername(), accessSeconds, Map.of("type", "access"));
        String refreshToken = jwtService.generateToken(user.getId(), user.getUsername(), refreshSeconds, Map.of("type", "refresh"));
        tokenStore.save(user.getId(), refreshToken, Instant.now().plusSeconds(refreshSeconds));
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("access_token", accessToken);
        data.put("refresh_token", refreshToken);
        data.put("user", currentUser);
        data.put("permissions", currentUser.permissions());
        data.put("roles", currentUser.roles());
        data.put("token_ttl", Map.of("access_seconds", accessSeconds, "refresh_seconds", refreshSeconds));
        return data;
    }

    private CurrentUser buildCurrentUser(User user) {
        List<Role> roles = roleRepository.findAllById(userRoleRepository.findByUserId(user.getId()).stream().map(UserRole::getRoleId).toList());
        List<String> roleCodes = roles.stream().map(Role::getRoleCode).toList();
        Set<Long> permissionIds = rolePermissionRepository.findByRoleIdIn(roles.stream().map(Role::getId).toList()).stream()
            .map(it -> it.getPermissionId()).collect(Collectors.toSet());
        List<String> permissions = permissionRepository.findAllById(permissionIds).stream()
            .map(permission -> permission.getPermissionCode()).sorted().toList();
        return new CurrentUser(
            user.getId(),
            user.getUsername(),
            user.getEmail(),
            user.getPhone(),
            user.getNickname(),
            user.getStatus(),
            roleCodes,
            permissions
        );
    }

    private BusinessException loginFailure(String account, String message, HttpServletRequest request) {
        logLogin(null, account, 0, message, request);
        return new BusinessException(message);
    }

    private void logLogin(Long userId, String account, int result, String reason, HttpServletRequest request) {
        LoginLog log = new LoginLog();
        log.setUserId(userId);
        log.setLoginAccount(account);
        log.setLoginResult(result);
        log.setFailReason(reason);
        log.setIp(request.getRemoteAddr());
        log.setUserAgent(request.getHeader("User-Agent"));
        log.setLoginAt(LocalDateTime.now(ZoneOffset.UTC));
        loginLogRepository.save(log);
    }

    private String requireString(Map<String, Object> payload, String key) {
        Object value = payload.get(key);
        if (!(value instanceof String text) || text.isBlank()) {
            throw new BusinessException(key + " 不能为空");
        }
        return text;
    }
}
