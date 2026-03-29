package com.example.property.mapper;

import com.example.property.entity.MeterReading;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MeterReadingRepository extends JpaRepository<MeterReading, Long> {
    List<MeterReading> findByDeletedAtIsNull();
    Optional<MeterReading> findByBillingPeriodIdAndRoomIdAndDeletedAtIsNull(Long billingPeriodId, Long roomId);
    List<MeterReading> findByRoomIdAndDeletedAtIsNull(Long roomId);
}
