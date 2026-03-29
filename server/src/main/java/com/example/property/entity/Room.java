package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "rooms")
public class Room extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private String roomNo;
    @Column(nullable = false)
    private Integer floorNo;
    private BigDecimal area;
    @Column(nullable = false)
    private String roomStatus;
    private String remark;
    private LocalDateTime deletedAt;
}
