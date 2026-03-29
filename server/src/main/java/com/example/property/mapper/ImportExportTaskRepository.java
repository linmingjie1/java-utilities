package com.example.property.mapper;

import com.example.property.entity.ImportExportTask;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ImportExportTaskRepository extends JpaRepository<ImportExportTask, Long> {
}
