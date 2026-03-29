package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "system_configs")
public class SystemConfig extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private String configKey;
    @Column(nullable = false, length = 4000)
    private String configValue;
    @Column(nullable = false)
    private String valueType;
    private String description;
    @Column(nullable = false)
    private Long updatedBy;
}
