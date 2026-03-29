package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(name = "billing_periods")
public class BillingPeriod extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private String periodName;
    @Column(nullable = false)
    private LocalDate startDate;
    @Column(nullable = false)
    private LocalDate endDate;
    @Column(nullable = false)
    private String periodStatus;
    @Column(nullable = false)
    private BigDecimal waterUnitPrice;
    @Column(nullable = false)
    private BigDecimal electricityUnitPrice;
    private String remark;
    @Column(nullable = false)
    private Long createdBy;
}
