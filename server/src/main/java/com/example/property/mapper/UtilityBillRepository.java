package com.example.property.mapper;

import com.example.property.entity.UtilityBill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UtilityBillRepository extends JpaRepository<UtilityBill, Long> {
    List<UtilityBill> findByBillingPeriodId(Long billingPeriodId);
    List<UtilityBill> findByRoomId(Long roomId);
    Optional<UtilityBill> findByMeterReadingId(Long meterReadingId);
}
