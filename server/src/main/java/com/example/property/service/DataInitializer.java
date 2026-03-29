package com.example.property.service;

import com.example.property.entity.*;
import com.example.property.mapper.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
@Profile("test")
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final UserRoleRepository userRoleRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final RoomRepository roomRepository;
    private final ResidentRepository residentRepository;
    private final BillingPeriodRepository billingPeriodRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final UtilityBillRepository utilityBillRepository;
    private final SystemConfigRepository systemConfigRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }
        LocalDateTime now = LocalDateTime.now();

        User admin = new User();
        admin.setUsername("admin");
        admin.setPasswordHash(passwordEncoder.encode("Admin@123456"));
        admin.setEmail("admin@example.com");
        admin.setPhone("13800000000");
        admin.setNickname("超级管理员");
        admin.setStatus(1);
        admin.setCreatedAt(now);
        admin.setUpdatedAt(now);
        userRepository.save(admin);

        Role superAdmin = role("super_admin", "超级管理员", "系统最高权限", now);
        Role buildingAdmin = role("building_admin", "楼栋管理员", "楼栋业务管理", now);
        Role residentRole = role("resident", "住户", "住户自助查看", now);
        roleRepository.saveAll(List.of(superAdmin, buildingAdmin, residentRole));

        List<Permission> permissions = List.of(
            permission("dashboard", "仪表盘", "menu", null, "/dashboard", now),
            permission("user", "用户管理", "menu", null, "/users", now),
            permission("role", "角色权限", "menu", null, "/roles", now),
            permission("room", "房间管理", "menu", null, "/rooms", now),
            permission("resident", "住户管理", "menu", null, "/residents", now),
            permission("billing-period", "账期管理", "menu", null, "/billing-periods", now),
            permission("meter-reading", "抄表管理", "menu", null, "/meter-readings", now),
            permission("bill", "账单管理", "menu", null, "/bills", now),
            permission("log", "日志管理", "menu", null, "/logs", now),
            permission("system-config", "系统配置", "menu", null, "/system-config", now),
            permission("import-export:task-list", "任务列表", "api", null, "GET /api/v1/import-export-tasks", now)
        );
        permissionRepository.saveAll(permissions);

        UserRole ur = new UserRole();
        ur.setUserId(admin.getId());
        ur.setRoleId(superAdmin.getId());
        ur.setCreatedAt(now);
        userRoleRepository.save(ur);

        permissionRepository.findAll().forEach(permission -> {
            RolePermission rp = new RolePermission();
            rp.setRoleId(superAdmin.getId());
            rp.setPermissionId(permission.getId());
            rp.setCreatedAt(now);
            rolePermissionRepository.save(rp);
        });
        saveRolePermissions(buildingAdmin.getId(), permissions, List.of("dashboard", "room", "resident", "billing-period", "meter-reading", "bill", "log", "import-export:task-list"), now);
        saveRolePermissions(residentRole.getId(), permissions, List.of("dashboard", "bill"), now);

        systemConfigRepository.save(config("system.register.enabled", "true", "bool", "是否开放注册", admin.getId(), now));
        systemConfigRepository.save(config("billing.default.water_unit_price", "3.8000", "decimal", "默认水价", admin.getId(), now));
        systemConfigRepository.save(config("billing.default.electricity_unit_price", "0.6800", "decimal", "默认电价", admin.getId(), now));
        systemConfigRepository.save(config("billing.period.rule", "monthly", "string", "账期规则", admin.getId(), now));

        Room room101 = room("101", 1, "occupied", "朝南单间", now);
        Room room102 = room("102", 1, "occupied", "靠窗", now);
        Room room201 = room("201", 2, "vacant", "待出租", now);
        roomRepository.saveAll(List.of(room101, room102, room201));

        User residentUser = new User();
        residentUser.setUsername("resident101");
        residentUser.setPasswordHash(passwordEncoder.encode("Resident@123"));
        residentUser.setEmail("resident101@example.com");
        residentUser.setPhone("13900000001");
        residentUser.setNickname("101住户");
        residentUser.setStatus(1);
        residentUser.setCreatedAt(now);
        residentUser.setUpdatedAt(now);
        userRepository.save(residentUser);

        UserRole residentUr = new UserRole();
        residentUr.setUserId(residentUser.getId());
        residentUr.setRoleId(residentRole.getId());
        residentUr.setCreatedAt(now);
        userRoleRepository.save(residentUr);

        Resident resident = new Resident();
        resident.setRoomId(room101.getId());
        resident.setUserId(residentUser.getId());
        resident.setResidentName("张三");
        resident.setPhone("13900000001");
        resident.setCheckInDate(LocalDate.now().minusMonths(4));
        resident.setIsPrimary(1);
        resident.setResidentStatus("active");
        resident.setCreatedAt(now);
        resident.setUpdatedAt(now);
        residentRepository.save(resident);

        BillingPeriod prev = period("2026-01", LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31), "published", admin.getId(), now);
        BillingPeriod current = period("2026-02", LocalDate.of(2026, 2, 1), LocalDate.of(2026, 2, 28), "published", admin.getId(), now);
        BillingPeriod draft = period("2026-03", LocalDate.of(2026, 3, 1), LocalDate.of(2026, 3, 31), "draft", admin.getId(), now);
        billingPeriodRepository.saveAll(List.of(prev, current, draft));

        MeterReading mr1 = reading(prev, room101.getId(), admin.getId(), bd("12"), bd("20"), bd("30"), bd("45"), now);
        MeterReading mr2 = reading(prev, room102.getId(), admin.getId(), bd("10"), bd("17"), bd("22"), bd("34"), now);
        MeterReading mr3 = reading(current, room101.getId(), admin.getId(), bd("20"), bd("29"), bd("45"), bd("61"), now);
        MeterReading mr4 = reading(current, room102.getId(), admin.getId(), bd("17"), bd("25"), bd("34"), bd("49"), now);
        meterReadingRepository.saveAll(List.of(mr1, mr2, mr3, mr4));

        utilityBillRepository.saveAll(List.of(
            bill(prev, mr1, now), bill(prev, mr2, now), bill(current, mr3, now), bill(current, mr4, now)
        ));
    }

    private Role role(String code, String name, String description, LocalDateTime now) {
        Role role = new Role();
        role.setRoleCode(code);
        role.setRoleName(name);
        role.setDescription(description);
        role.setStatus(1);
        role.setCreatedAt(now);
        role.setUpdatedAt(now);
        return role;
    }

    private Permission permission(String code, String name, String type, Long parentId, String path, LocalDateTime now) {
        Permission permission = new Permission();
        permission.setPermissionCode(code);
        permission.setPermissionName(name);
        permission.setPermissionType(type);
        permission.setParentId(parentId);
        permission.setPath(path);
        permission.setCreatedAt(now);
        permission.setUpdatedAt(now);
        return permission;
    }

    private void saveRolePermissions(Long roleId, List<Permission> permissions, List<String> codes, LocalDateTime now) {
        permissions.stream()
            .filter(item -> codes.contains(item.getPermissionCode()))
            .forEach(permission -> {
                RolePermission rp = new RolePermission();
                rp.setRoleId(roleId);
                rp.setPermissionId(permission.getId());
                rp.setCreatedAt(now);
                rolePermissionRepository.save(rp);
            });
    }

    private SystemConfig config(String key, String value, String type, String description, Long userId, LocalDateTime now) {
        SystemConfig config = new SystemConfig();
        config.setConfigKey(key);
        config.setConfigValue(value);
        config.setValueType(type);
        config.setDescription(description);
        config.setUpdatedBy(userId);
        config.setCreatedAt(now);
        config.setUpdatedAt(now);
        return config;
    }

    private Room room(String roomNo, int floorNo, String status, String remark, LocalDateTime now) {
        Room room = new Room();
        room.setRoomNo(roomNo);
        room.setFloorNo(floorNo);
        room.setArea(new BigDecimal("28.50"));
        room.setRoomStatus(status);
        room.setRemark(remark);
        room.setCreatedAt(now);
        room.setUpdatedAt(now);
        return room;
    }

    private BillingPeriod period(String name, LocalDate start, LocalDate end, String status, Long userId, LocalDateTime now) {
        BillingPeriod item = new BillingPeriod();
        item.setPeriodName(name);
        item.setStartDate(start);
        item.setEndDate(end);
        item.setPeriodStatus(status);
        item.setWaterUnitPrice(new BigDecimal("3.8000"));
        item.setElectricityUnitPrice(new BigDecimal("0.6800"));
        item.setCreatedBy(userId);
        item.setCreatedAt(now);
        item.setUpdatedAt(now);
        return item;
    }

    private MeterReading reading(BillingPeriod period, Long roomId, Long userId, BigDecimal prevWater, BigDecimal currentWater, BigDecimal prevElec, BigDecimal currentElec, LocalDateTime now) {
        MeterReading item = new MeterReading();
        item.setBillingPeriodId(period.getId());
        item.setRoomId(roomId);
        item.setPreviousWaterReading(prevWater);
        item.setCurrentWaterReading(currentWater);
        item.setWaterUsage(currentWater.subtract(prevWater));
        item.setPreviousElectricityReading(prevElec);
        item.setCurrentElectricityReading(currentElec);
        item.setElectricityUsage(currentElec.subtract(prevElec));
        item.setWaterUnitPrice(period.getWaterUnitPrice());
        item.setElectricityUnitPrice(period.getElectricityUnitPrice());
        item.setRecordedBy(userId);
        item.setCreatedAt(now);
        item.setUpdatedAt(now);
        return item;
    }

    private UtilityBill bill(BillingPeriod period, MeterReading reading, LocalDateTime now) {
        UtilityBill bill = new UtilityBill();
        bill.setBillingPeriodId(period.getId());
        bill.setRoomId(reading.getRoomId());
        bill.setMeterReadingId(reading.getId());
        bill.setWaterAmount(reading.getWaterUsage().multiply(period.getWaterUnitPrice()).setScale(2, java.math.RoundingMode.HALF_UP));
        bill.setElectricityAmount(reading.getElectricityUsage().multiply(period.getElectricityUnitPrice()).setScale(2, java.math.RoundingMode.HALF_UP));
        bill.setTotalAmount(bill.getWaterAmount().add(bill.getElectricityAmount()));
        bill.setBillStatus("generated");
        bill.setGeneratedAt(now);
        bill.setCreatedAt(now);
        bill.setUpdatedAt(now);
        return bill;
    }

    private BigDecimal bd(String value) {
        return new BigDecimal(value);
    }
}
