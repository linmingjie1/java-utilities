package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "residents")
public class Resident extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private Long roomId;
    private Long userId;
    @Column(nullable = false)
    private String residentName;
    private String phone;
    private String idCardNo;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    @Column(nullable = false, columnDefinition = "TINYINT")
    private Integer isPrimary;
    @Column(nullable = false)
    private String residentStatus;
    private String remark;
    private LocalDateTime deletedAt;
}
