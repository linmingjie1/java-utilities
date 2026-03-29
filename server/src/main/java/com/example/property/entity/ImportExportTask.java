package com.example.property.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "import_export_tasks")
public class ImportExportTask extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String taskType;
    @Column(nullable = false)
    private String businessType;
    @Column(nullable = false)
    private String fileName;
    private String filePath;
    @Column(nullable = false)
    private String taskStatus;
    @Column(nullable = false)
    private Integer totalCount;
    @Column(nullable = false)
    private Integer successCount;
    @Column(nullable = false)
    private Integer failCount;
    private String errorReportPath;
    @Column(nullable = false)
    private Long createdBy;
}
