package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "roles")
public class Role extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private String roleCode;
    @Column(nullable = false)
    private String roleName;
    private String description;
    @Column(nullable = false, columnDefinition = "TINYINT")
    private Integer status;
}
