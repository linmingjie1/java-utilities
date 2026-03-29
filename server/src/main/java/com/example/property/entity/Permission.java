package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "permissions")
public class Permission extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private String permissionCode;
    @Column(nullable = false)
    private String permissionName;
    @Column(nullable = false)
    private String permissionType;
    private Long parentId;
    private String path;
}
