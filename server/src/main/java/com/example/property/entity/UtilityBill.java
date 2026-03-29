package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "utility_bills")
public class UtilityBill extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private Long billingPeriodId;
    @Column(nullable = false)
    private Long roomId;
    @Column(nullable = false, unique = true)
    private Long meterReadingId;
    @Column(nullable = false)
    private BigDecimal waterAmount;
    @Column(nullable = false)
    private BigDecimal electricityAmount;
    @Column(nullable = false)
    private BigDecimal totalAmount;
    @Column(nullable = false)
    private String billStatus;
    @Column(nullable = false)
    private LocalDateTime generatedAt;
}
