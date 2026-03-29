package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "meter_readings")
public class MeterReading extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private Long billingPeriodId;
    @Column(nullable = false)
    private Long roomId;
    @Column(nullable = false)
    private BigDecimal previousWaterReading;
    @Column(nullable = false)
    private BigDecimal currentWaterReading;
    @Column(nullable = false)
    private BigDecimal waterUsage;
    @Column(nullable = false)
    private BigDecimal previousElectricityReading;
    @Column(nullable = false)
    private BigDecimal currentElectricityReading;
    @Column(nullable = false)
    private BigDecimal electricityUsage;
    @Column(nullable = false)
    private BigDecimal waterUnitPrice;
    @Column(nullable = false)
    private BigDecimal electricityUnitPrice;
    @Column(nullable = false)
    private Long recordedBy;
    private String remark;
    private LocalDateTime deletedAt;
}
