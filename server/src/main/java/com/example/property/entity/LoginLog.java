package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "login_logs")
public class LoginLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long userId;
    @Column(nullable = false)
    private String loginAccount;
    @Column(nullable = false, columnDefinition = "TINYINT")
    private Integer loginResult;
    private String ip;
    @Column(length = 512)
    private String userAgent;
    private String failReason;
    @Column(nullable = false)
    private LocalDateTime loginAt;
}
