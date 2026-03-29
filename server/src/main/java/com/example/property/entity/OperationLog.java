package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "operation_logs")
public class OperationLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long userId;
    private String username;
    @Column(nullable = false)
    private String moduleName;
    @Column(nullable = false)
    private String operationType;
    private String requestMethod;
    private String requestPath;
    @Column(length = 4000)
    private String requestParams;
    private Integer responseCode;
    @Column(nullable = false, columnDefinition = "TINYINT")
    private Integer operationResult;
    private String errorMessage;
    @Column(nullable = false)
    private LocalDateTime operationAt;
}
