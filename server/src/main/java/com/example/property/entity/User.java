package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "users")
public class User extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true, length = 64)
    private String username;
    @Column(nullable = false)
    private String passwordHash;
    private String email;
    private String phone;
    private String nickname;
    @Column(nullable = false, columnDefinition = "TINYINT")
    private Integer status;
    private LocalDateTime lastLoginAt;
    private LocalDateTime deletedAt;
}
