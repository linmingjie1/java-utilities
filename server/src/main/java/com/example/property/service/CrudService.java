package com.example.property.service;

import com.example.property.common.BusinessException;
import com.example.property.common.PageResponse;
import com.example.property.entity.*;
import com.example.property.mapper.*;
import com.example.property.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
public class CrudService {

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
    private final LoginLogRepository loginLogRepository;
    private final OperationLogRepository operationLogRepository;
    private final ImportExportTaskRepository importExportTaskRepository;
    private final AuthService authService;

    public PageResponse<Map<String, Object>> listUsers(Map<String, String> query) {
        List<Role> roles = roleRepository.findAll();
        Map<Long, Role> roleMap = roles.stream().collect(Collectors.toMap(Role::getId, Function.identity()));
        List<UserRole> userRoles = userRoleRepository.findAll();
        List<Map<String, Object>> items = userRepository.findByDeletedAtIsNull().stream()
            .filter(user -> like(user.getUsername(), query.get("keyword")) || like(user.getEmail(), query.get("keyword")) || like(user.getPhone(), query.get("keyword")))
            .filter(user -> query.get("status") == null || Objects.equals(user.getStatus(), Integer.parseInt(query.get("status"))))
            .map(user -> {
                List<String> roleCodes = userRoles.stream()
                    .filter(item -> item.getUserId().equals(user.getId()))
                    .map(item -> roleMap.get(item.getRoleId()))
                    .filter(Objects::nonNull)
                    .map(Role::getRoleCode)
                    .toList();
                if (query.get("role_code") != null && !roleCodes.contains(query.get("role_code"))) {
                    return null;
                }
                return mapOf(
                    "id", user.getId(),
                    "username", user.getUsername(),
                    "email", nv(user.getEmail()),
                    "phone", nv(user.getPhone()),
                    "nickname", nv(user.getNickname()),
                    "status", user.getStatus(),
                    "last_login_at", user.getLastLoginAt(),
                    "role_codes", roleCodes
                );
            })
            .filter(Objects::nonNull)
            .sorted(Comparator.comparing(item -> ((Long) item.get("id"))))
            .toList();
        return page(items, query);
    }

    @Transactional
    public void createUser(Map<String, Object> payload) {
        User user = new User();
        user.setUsername(text(payload, "username"));
        user.setPasswordHash(new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode(text(payload, "password")));
        user.setEmail((String) payload.get("email"));
        user.setPhone((String) payload.get("phone"));
        user.setNickname((String) payload.get("nickname"));
        user.setStatus(intValue(payload.getOrDefault("status", 1)));
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        authService.validateUserUnique(user, null);
        userRepository.save(user);
        List<?> roleIds = (List<?>) payload.get("role_ids");
        if (roleIds != null && !roleIds.isEmpty()) {
            authService.assignRoles(user.getId(), roleIds.stream().map(id -> Long.parseLong(id.toString())).toList());
        }
    }

    @Transactional
    public void updateUser(Long id, Map<String, Object> payload) {
        User user = requireUser(id);
        user.setEmail((String) payload.get("email"));
        user.setPhone((String) payload.get("phone"));
        user.setNickname((String) payload.get("nickname"));
        if (payload.get("status") != null) {
            user.setStatus(intValue(payload.get("status")));
        }
        user.setUpdatedAt(LocalDateTime.now());
        authService.validateUserUnique(user, id);
        userRepository.save(user);
    }

    public void toggleUserStatus(Long id, Integer status) {
        User user = requireUser(id);
        user.setStatus(status);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    public void resetUserPassword(Long id, String newPassword) {
        User user = requireUser(id);
        user.setPasswordHash(new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode(newPassword));
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    public void assignUserRoles(Long id, List<Long> roleIds) {
        requireUser(id);
        authService.assignRoles(id, roleIds);
    }

    public void deleteUser(Long id) {
        User user = requireUser(id);
        user.setDeletedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    public List<Map<String, Object>> listRoles() {
        return roleRepository.findAll().stream().sorted(Comparator.comparing(Role::getId)).map(role -> mapOf(
            "id", role.getId(), "role_code", role.getRoleCode(), "role_name", role.getRoleName(),
            "description", nv(role.getDescription()), "status", role.getStatus()
        )).toList();
    }

    @Transactional
    public void createRole(Map<String, Object> payload) {
        Role role = new Role();
        role.setRoleCode(text(payload, "role_code"));
        role.setRoleName(text(payload, "role_name"));
        role.setDescription((String) payload.get("description"));
        role.setStatus(intValue(payload.getOrDefault("status", 1)));
        role.setCreatedAt(LocalDateTime.now());
        role.setUpdatedAt(LocalDateTime.now());
        roleRepository.save(role);
    }

    public void updateRole(Long id, Map<String, Object> payload) {
        Role role = roleRepository.findById(id).orElseThrow(() -> new BusinessException("角色不存在"));
        role.setRoleName(text(payload, "role_name"));
        role.setDescription((String) payload.get("description"));
        role.setStatus(intValue(payload.getOrDefault("status", role.getStatus())));
        role.setUpdatedAt(LocalDateTime.now());
        roleRepository.save(role);
    }

    public void deleteRole(Long id) {
        roleRepository.deleteById(id);
        rolePermissionRepository.deleteByRoleId(id);
    }

    public List<Map<String, Object>> listPermissions() {
        return permissionRepository.findAll().stream().sorted(Comparator.comparing(Permission::getId)).map(permission -> mapOf(
            "id", permission.getId(), "permission_code", permission.getPermissionCode(),
            "permission_name", permission.getPermissionName(), "permission_type", permission.getPermissionType(),
            "parent_id", permission.getParentId(), "path", nv(permission.getPath())
        )).toList();
    }

    @Transactional
    public void assignRolePermissions(Long id, List<Long> permissionIds) {
        rolePermissionRepository.deleteByRoleId(id);
        LocalDateTime now = LocalDateTime.now();
        permissionIds.stream().distinct().forEach(permissionId -> {
            RolePermission rp = new RolePermission();
            rp.setRoleId(id);
            rp.setPermissionId(permissionId);
            rp.setCreatedAt(now);
            rolePermissionRepository.save(rp);
        });
    }

    public PageResponse<Map<String, Object>> listRooms(Map<String, String> query) {
        List<Map<String, Object>> items = roomRepository.findByDeletedAtIsNull().stream()
            .filter(room -> query.get("keyword") == null || like(room.getRoomNo(), query.get("keyword")))
            .filter(room -> query.get("floor_no") == null || Objects.equals(room.getFloorNo(), Integer.parseInt(query.get("floor_no"))))
            .filter(room -> query.get("room_status") == null || Objects.equals(room.getRoomStatus(), query.get("room_status")))
            .sorted(Comparator.comparing(Room::getRoomNo))
            .map(room -> mapOf("id", room.getId(), "room_no", room.getRoomNo(), "floor_no", room.getFloorNo(),
                "area", room.getArea(), "room_status", room.getRoomStatus(), "remark", nv(room.getRemark())))
            .toList();
        return page(items, query);
    }

    public void createRoom(Map<String, Object> payload) {
        if (roomRepository.findByRoomNoAndDeletedAtIsNull(text(payload, "room_no")).isPresent()) {
            throw new BusinessException("房间号已存在");
        }
        Room room = new Room();
        room.setRoomNo(text(payload, "room_no"));
        room.setFloorNo(intValue(payload.get("floor_no")));
        room.setArea(decimal(payload.get("area")));
        room.setRoomStatus(text(payload, "room_status"));
        room.setRemark((String) payload.get("remark"));
        room.setCreatedAt(LocalDateTime.now());
        room.setUpdatedAt(LocalDateTime.now());
        roomRepository.save(room);
    }

    public void updateRoom(Long id, Map<String, Object> payload) {
        Room room = roomRepository.findById(id).orElseThrow(() -> new BusinessException("房间不存在"));
        room.setFloorNo(intValue(payload.get("floor_no")));
        room.setArea(decimal(payload.get("area")));
        room.setRoomStatus(text(payload, "room_status"));
        room.setRemark((String) payload.get("remark"));
        room.setUpdatedAt(LocalDateTime.now());
        roomRepository.save(room);
    }

    public void deleteRoom(Long id) {
        Room room = roomRepository.findById(id).orElseThrow(() -> new BusinessException("房间不存在"));
        room.setDeletedAt(LocalDateTime.now());
        room.setUpdatedAt(LocalDateTime.now());
        roomRepository.save(room);
    }

    public PageResponse<Map<String, Object>> listResidents(Map<String, String> query) {
        Map<Long, Room> roomMap = roomRepository.findByDeletedAtIsNull().stream().collect(Collectors.toMap(Room::getId, Function.identity()));
        List<Map<String, Object>> items = residentRepository.findByDeletedAtIsNull().stream()
            .filter(item -> query.get("keyword") == null || like(item.getResidentName(), query.get("keyword")))
            .filter(item -> query.get("phone") == null || like(item.getPhone(), query.get("phone")))
            .filter(item -> query.get("resident_status") == null || Objects.equals(item.getResidentStatus(), query.get("resident_status")))
            .filter(item -> {
                Room room = roomMap.get(item.getRoomId());
                return query.get("room_no") == null || (room != null && like(room.getRoomNo(), query.get("room_no")));
            })
            .sorted(Comparator.comparing(Resident::getId))
            .map(item -> mapOf(
                "id", item.getId(), "room_id", item.getRoomId(), "user_id", item.getUserId(),
                "resident_name", item.getResidentName(), "phone", nv(item.getPhone()), "id_card_no", nv(item.getIdCardNo()),
                "check_in_date", item.getCheckInDate(), "check_out_date", item.getCheckOutDate(), "is_primary", item.getIsPrimary(),
                "resident_status", item.getResidentStatus(), "remark", nv(item.getRemark()),
                "room_no", roomMap.containsKey(item.getRoomId()) ? roomMap.get(item.getRoomId()).getRoomNo() : "-"
            )).toList();
        return page(items, query);
    }

    public void createResident(Map<String, Object> payload) {
        Resident resident = new Resident();
        fillResident(resident, payload);
        resident.setCreatedAt(LocalDateTime.now());
        resident.setUpdatedAt(LocalDateTime.now());
        residentRepository.save(resident);
    }

    public void updateResident(Long id, Map<String, Object> payload) {
        Resident resident = residentRepository.findById(id).orElseThrow(() -> new BusinessException("住户不存在"));
        fillResident(resident, payload);
        resident.setUpdatedAt(LocalDateTime.now());
        residentRepository.save(resident);
    }

    public void deleteResident(Long id) {
        Resident resident = residentRepository.findById(id).orElseThrow(() -> new BusinessException("住户不存在"));
        resident.setDeletedAt(LocalDateTime.now());
        resident.setUpdatedAt(LocalDateTime.now());
        residentRepository.save(resident);
    }

    public PageResponse<Map<String, Object>> listBillingPeriods(Map<String, String> query) {
        List<Map<String, Object>> items = billingPeriodRepository.findAll().stream()
            .filter(item -> query.get("period_name") == null || like(item.getPeriodName(), query.get("period_name")))
            .filter(item -> query.get("period_status") == null || Objects.equals(item.getPeriodStatus(), query.get("period_status")))
            .sorted(Comparator.comparing(BillingPeriod::getStartDate).reversed())
            .map(item -> mapOf(
                "id", item.getId(), "period_name", item.getPeriodName(), "start_date", item.getStartDate(),
                "end_date", item.getEndDate(), "period_status", item.getPeriodStatus(),
                "water_unit_price", item.getWaterUnitPrice(), "electricity_unit_price", item.getElectricityUnitPrice(),
                "remark", nv(item.getRemark())
            )).toList();
        return page(items, query);
    }

    public void createBillingPeriod(Map<String, Object> payload, CurrentUser user) {
        BillingPeriod item = new BillingPeriod();
        item.setPeriodName(text(payload, "period_name"));
        if (billingPeriodRepository.findByPeriodName(item.getPeriodName()).isPresent()) {
            throw new BusinessException("账期名称已存在");
        }
        fillBillingPeriod(item, payload);
        item.setPeriodStatus("draft");
        item.setCreatedBy(user.id());
        item.setCreatedAt(LocalDateTime.now());
        item.setUpdatedAt(LocalDateTime.now());
        billingPeriodRepository.save(item);
    }

    public void updateBillingPeriod(Long id, Map<String, Object> payload) {
        BillingPeriod item = billingPeriodRepository.findById(id).orElseThrow(() -> new BusinessException("账期不存在"));
        if (!"draft".equals(item.getPeriodStatus())) {
            throw new BusinessException("仅草稿账期允许编辑");
        }
        fillBillingPeriod(item, payload);
        item.setUpdatedAt(LocalDateTime.now());
        billingPeriodRepository.save(item);
    }

    public void deleteBillingPeriod(Long id) {
        BillingPeriod item = billingPeriodRepository.findById(id).orElseThrow(() -> new BusinessException("账期不存在"));
        if (!"draft".equals(item.getPeriodStatus())) {
            throw new BusinessException("仅草稿账期允许删除");
        }
        billingPeriodRepository.delete(item);
    }

    public void publishBillingPeriod(Long id) {
        BillingPeriod item = billingPeriodRepository.findById(id).orElseThrow(() -> new BusinessException("账期不存在"));
        item.setPeriodStatus("published");
        item.setUpdatedAt(LocalDateTime.now());
        billingPeriodRepository.save(item);
    }

    public void revertBillingPeriod(Long id) {
        BillingPeriod item = billingPeriodRepository.findById(id).orElseThrow(() -> new BusinessException("账期不存在"));
        item.setPeriodStatus("draft");
        item.setUpdatedAt(LocalDateTime.now());
        billingPeriodRepository.save(item);
    }

    public PageResponse<Map<String, Object>> listMeterReadings(Map<String, String> query, CurrentUser user) {
        Map<Long, Room> roomMap = roomRepository.findByDeletedAtIsNull().stream().collect(Collectors.toMap(Room::getId, Function.identity()));
        Stream<MeterReading> stream = meterReadingRepository.findByDeletedAtIsNull().stream();
        if (isResident(user)) {
            Set<Long> roomIds = residentRepository.findByDeletedAtIsNull().stream()
                .filter(item -> Objects.equals(item.getUserId(), user.id()))
                .map(Resident::getRoomId).collect(Collectors.toSet());
            stream = stream.filter(item -> roomIds.contains(item.getRoomId()));
        }
        List<Map<String, Object>> items = stream
            .filter(item -> query.get("billing_period_id") == null || Objects.equals(item.getBillingPeriodId(), Long.parseLong(query.get("billing_period_id"))))
            .filter(item -> {
                Room room = roomMap.get(item.getRoomId());
                return query.get("room_no") == null || (room != null && like(room.getRoomNo(), query.get("room_no")));
            })
            .sorted(Comparator.comparing(MeterReading::getId).reversed())
            .map(item -> mapOf(
                "id", item.getId(), "billing_period_id", item.getBillingPeriodId(), "room_id", item.getRoomId(),
                "room_no", roomMap.get(item.getRoomId()).getRoomNo(), "previous_water_reading", item.getPreviousWaterReading(),
                "current_water_reading", item.getCurrentWaterReading(), "water_usage", item.getWaterUsage(),
                "previous_electricity_reading", item.getPreviousElectricityReading(), "current_electricity_reading", item.getCurrentElectricityReading(),
                "electricity_usage", item.getElectricityUsage(), "water_unit_price", item.getWaterUnitPrice(),
                "electricity_unit_price", item.getElectricityUnitPrice(), "remark", nv(item.getRemark())
            )).toList();
        return page(items, query);
    }

    @Transactional
    public void createMeterReading(Map<String, Object> payload, CurrentUser user) {
        BillingPeriod period = requireBillingPeriod(longValue(payload.get("billing_period_id")));
        assertDraft(period);
        Long roomId = longValue(payload.get("room_id"));
        if (meterReadingRepository.findByBillingPeriodIdAndRoomIdAndDeletedAtIsNull(period.getId(), roomId).isPresent()) {
            throw new BusinessException("该账期房间抄表已存在");
        }
        MeterReading item = new MeterReading();
        item.setBillingPeriodId(period.getId());
        item.setRoomId(roomId);
        fillMeterReading(item, payload, period, user.id());
        item.setCreatedAt(LocalDateTime.now());
        item.setUpdatedAt(LocalDateTime.now());
        meterReadingRepository.save(item);
        upsertBill(item);
    }

    @Transactional
    public void updateMeterReading(Long id, Map<String, Object> payload, CurrentUser user) {
        MeterReading item = meterReadingRepository.findById(id).orElseThrow(() -> new BusinessException("抄表不存在"));
        BillingPeriod period = requireBillingPeriod(item.getBillingPeriodId());
        assertDraft(period);
        fillMeterReading(item, payload, period, user.id());
        item.setUpdatedAt(LocalDateTime.now());
        meterReadingRepository.save(item);
        upsertBill(item);
    }

    public void deleteMeterReading(Long id) {
        MeterReading item = meterReadingRepository.findById(id).orElseThrow(() -> new BusinessException("抄表不存在"));
        BillingPeriod period = requireBillingPeriod(item.getBillingPeriodId());
        assertDraft(period);
        item.setDeletedAt(LocalDateTime.now());
        item.setUpdatedAt(LocalDateTime.now());
        meterReadingRepository.save(item);
        utilityBillRepository.findByMeterReadingId(item.getId()).ifPresent(utilityBillRepository::delete);
    }

    public PageResponse<Map<String, Object>> listBills(Map<String, String> query, CurrentUser user) {
        Map<Long, Room> roomMap = roomRepository.findByDeletedAtIsNull().stream().collect(Collectors.toMap(Room::getId, Function.identity()));
        Stream<UtilityBill> stream = utilityBillRepository.findAll().stream();
        if (isResident(user)) {
            Set<Long> roomIds = residentRepository.findByDeletedAtIsNull().stream()
                .filter(item -> Objects.equals(item.getUserId(), user.id()))
                .map(Resident::getRoomId).collect(Collectors.toSet());
            stream = stream.filter(item -> roomIds.contains(item.getRoomId()));
        }
        List<Map<String, Object>> items = stream
            .filter(item -> query.get("billing_period_id") == null || Objects.equals(item.getBillingPeriodId(), Long.parseLong(query.get("billing_period_id"))))
            .filter(item -> {
                Room room = roomMap.get(item.getRoomId());
                return query.get("room_no") == null || (room != null && like(room.getRoomNo(), query.get("room_no")));
            })
            .sorted(Comparator.comparing(UtilityBill::getGeneratedAt).reversed())
            .map(item -> mapOf(
                "id", item.getId(), "billing_period_id", item.getBillingPeriodId(), "room_id", item.getRoomId(),
                "room_no", roomMap.get(item.getRoomId()).getRoomNo(), "water_amount", item.getWaterAmount(),
                "electricity_amount", item.getElectricityAmount(), "total_amount", item.getTotalAmount(),
                "bill_status", item.getBillStatus(), "generated_at", item.getGeneratedAt()
            )).toList();
        return page(items, query);
    }

    public Map<String, Object> billSummary(Long billingPeriodId) {
        List<UtilityBill> bills = utilityBillRepository.findByBillingPeriodId(billingPeriodId);
        return mapOf(
            "billing_period_id", billingPeriodId,
            "room_count", bills.size(),
            "water_amount_total", sumAmount(bills.stream().map(UtilityBill::getWaterAmount).toList()),
            "electricity_amount_total", sumAmount(bills.stream().map(UtilityBill::getElectricityAmount).toList()),
            "total_amount", sumAmount(bills.stream().map(UtilityBill::getTotalAmount).toList())
        );
    }

    public Map<String, Object> billCompare(Long previousPeriodId, Long currentPeriodId) {
        Map<Long, UtilityBill> previousMap = utilityBillRepository.findByBillingPeriodId(previousPeriodId).stream()
            .collect(Collectors.toMap(UtilityBill::getRoomId, Function.identity(), (a, b) -> a));
        Map<Long, UtilityBill> currentMap = utilityBillRepository.findByBillingPeriodId(currentPeriodId).stream()
            .collect(Collectors.toMap(UtilityBill::getRoomId, Function.identity(), (a, b) -> a));
        Map<Long, Room> roomMap = roomRepository.findByDeletedAtIsNull().stream().collect(Collectors.toMap(Room::getId, Function.identity()));
        List<Map<String, Object>> items = Stream.concat(previousMap.keySet().stream(), currentMap.keySet().stream()).distinct()
            .map(roomId -> {
                UtilityBill previous = previousMap.get(roomId);
                UtilityBill current = currentMap.get(roomId);
                BigDecimal previousWater = previous == null ? BigDecimal.ZERO : previous.getWaterAmount();
                BigDecimal previousElectricity = previous == null ? BigDecimal.ZERO : previous.getElectricityAmount();
                BigDecimal previousTotal = previous == null ? BigDecimal.ZERO : previous.getTotalAmount();
                BigDecimal currentWater = current == null ? BigDecimal.ZERO : current.getWaterAmount();
                BigDecimal currentElectricity = current == null ? BigDecimal.ZERO : current.getElectricityAmount();
                BigDecimal currentTotal = current == null ? BigDecimal.ZERO : current.getTotalAmount();
                return mapOf(
                    "room_id", roomId, "room_no", roomMap.get(roomId).getRoomNo(),
                    "current_water_amount", currentWater, "current_electricity_amount", currentElectricity, "current_total_amount", currentTotal,
                    "previous_water_amount", previousWater, "previous_electricity_amount", previousElectricity, "previous_total_amount", previousTotal,
                    "water_amount_change", currentWater.subtract(previousWater), "electricity_amount_change", currentElectricity.subtract(previousElectricity),
                    "total_amount_change", currentTotal.subtract(previousTotal)
                );
            }).sorted(Comparator.comparing(item -> item.get("room_no").toString())).toList();
        BigDecimal previousTotal = sumAmount(previousMap.values().stream().map(UtilityBill::getTotalAmount).toList());
        BigDecimal currentTotal = sumAmount(currentMap.values().stream().map(UtilityBill::getTotalAmount).toList());
        return mapOf("items", items, "current_total", currentTotal, "previous_total", previousTotal, "total_amount_diff", currentTotal.subtract(previousTotal));
    }

    public Map<String, Object> dashboardStats() {
        List<Room> rooms = roomRepository.findByDeletedAtIsNull();
        List<Resident> residents = residentRepository.findByDeletedAtIsNull();
        Optional<BillingPeriod> currentPeriod = billingPeriodRepository.findAll().stream()
            .filter(item -> "published".equals(item.getPeriodStatus()))
            .max(Comparator.comparing(BillingPeriod::getStartDate));
        List<UtilityBill> bills = currentPeriod.map(period -> utilityBillRepository.findByBillingPeriodId(period.getId())).orElseGet(List::of);
        return mapOf(
            "room_total", rooms.size(),
            "occupied_room_total", rooms.stream().filter(item -> "occupied".equals(item.getRoomStatus())).count(),
            "vacant_room_total", rooms.stream().filter(item -> "vacant".equals(item.getRoomStatus())).count(),
            "resident_total", residents.size(),
            "current_bill_count", bills.size(),
            "current_water_amount", sumAmount(bills.stream().map(UtilityBill::getWaterAmount).toList()),
            "current_electricity_amount", sumAmount(bills.stream().map(UtilityBill::getElectricityAmount).toList()),
            "current_total_amount", sumAmount(bills.stream().map(UtilityBill::getTotalAmount).toList())
        );
    }

    public List<Map<String, Object>> dashboardTrends() {
        return billingPeriodRepository.findAll().stream()
            .sorted(Comparator.comparing(BillingPeriod::getStartDate))
            .map(period -> mapOf(
                "billing_period_id", period.getId(),
                "period_name", period.getPeriodName(),
                "total_amount", sumAmount(utilityBillRepository.findByBillingPeriodId(period.getId()).stream().map(UtilityBill::getTotalAmount).toList())
            )).toList();
    }

    public List<Map<String, Object>> dashboardTopRooms() {
        Map<Long, Room> roomMap = roomRepository.findByDeletedAtIsNull().stream().collect(Collectors.toMap(Room::getId, Function.identity()));
        return utilityBillRepository.findAll().stream()
            .collect(Collectors.groupingBy(UtilityBill::getRoomId,
                Collectors.reducing(BigDecimal.ZERO, UtilityBill::getTotalAmount, BigDecimal::add)))
            .entrySet().stream()
            .sorted(Map.Entry.<Long, BigDecimal>comparingByValue().reversed()).limit(8)
            .map(entry -> mapOf("room_id", entry.getKey(), "room_no", roomMap.get(entry.getKey()).getRoomNo(), "total_amount", entry.getValue()))
            .toList();
    }

    public List<Map<String, Object>> listSystemConfigs() {
        return systemConfigRepository.findAll().stream().sorted(Comparator.comparing(SystemConfig::getId))
            .map(item -> mapOf("id", item.getId(), "config_key", item.getConfigKey(), "config_value", item.getConfigValue(),
                "value_type", item.getValueType(), "description", nv(item.getDescription()))).toList();
    }

    public void updateSystemConfigs(List<Map<String, Object>> items, CurrentUser user) {
        items.forEach(item -> {
            SystemConfig config = systemConfigRepository.findByConfigKey(text(item, "config_key"))
                .orElseThrow(() -> new BusinessException("配置不存在"));
            config.setConfigValue(text(item, "config_value"));
            config.setValueType(text(item, "value_type"));
            config.setDescription((String) item.get("description"));
            config.setUpdatedBy(user.id());
            config.setUpdatedAt(LocalDateTime.now());
            systemConfigRepository.save(config);
        });
    }

    public PageResponse<Map<String, Object>> listLoginLogs(Map<String, String> query) {
        List<Map<String, Object>> items = loginLogRepository.findAll().stream()
            .sorted(Comparator.comparing(LoginLog::getLoginAt).reversed())
            .map(item -> mapOf("id", item.getId(), "user_id", item.getUserId(), "login_account", item.getLoginAccount(),
                "login_result", item.getLoginResult(), "ip", nv(item.getIp()), "user_agent", nv(item.getUserAgent()),
                "fail_reason", nv(item.getFailReason()), "login_at", item.getLoginAt()))
            .toList();
        return page(items, query);
    }

    public PageResponse<Map<String, Object>> listOperationLogs(Map<String, String> query) {
        List<Map<String, Object>> items = operationLogRepository.findAll().stream()
            .sorted(Comparator.comparing(OperationLog::getOperationAt).reversed())
            .map(item -> mapOf("id", item.getId(), "username", nv(item.getUsername()), "module_name", item.getModuleName(),
                "operation_type", item.getOperationType(), "request_method", nv(item.getRequestMethod()), "request_path", nv(item.getRequestPath()),
                "request_params", nv(item.getRequestParams()), "response_code", item.getResponseCode(),
                "operation_result", item.getOperationResult(), "error_message", nv(item.getErrorMessage()), "operation_at", item.getOperationAt()))
            .toList();
        return page(items, query);
    }

    public PageResponse<Map<String, Object>> listTasks(Map<String, String> query) {
        List<Map<String, Object>> items = importExportTaskRepository.findAll().stream()
            .sorted(Comparator.comparing(ImportExportTask::getCreatedAt).reversed())
            .map(item -> mapOf("id", item.getId(), "task_type", item.getTaskType(), "business_type", item.getBusinessType(),
                "file_name", item.getFileName(), "file_path", nv(item.getFilePath()), "task_status", item.getTaskStatus(),
                "total_count", item.getTotalCount(), "success_count", item.getSuccessCount(), "fail_count", item.getFailCount(),
                "error_report_path", nv(item.getErrorReportPath()), "created_at", item.getCreatedAt()))
            .toList();
        return page(items, query);
    }

    public Map<String, Object> createImportTask(String businessType, MultipartFile file, CurrentUser user) {
        ImportExportTask task = buildTask("import", businessType, file.getOriginalFilename(), "/tmp/" + file.getOriginalFilename(), user.id());
        importExportTaskRepository.save(task);
        return taskMap(task);
    }

    public Map<String, Object> createExportTask(String businessType, CurrentUser user) {
        String filePath = "/tmp/export-" + businessType + "-" + System.currentTimeMillis() + ".xlsx";
        ImportExportTask task = buildTask("export", businessType, businessType + ".xlsx", filePath, user.id());
        importExportTaskRepository.save(task);
        return taskMap(task);
    }

    public void writeOperationLog(CurrentUser user, String moduleName, String operationType, String requestMethod, String requestPath, int responseCode, int result, String errorMessage) {
        OperationLog log = new OperationLog();
        log.setUserId(user == null ? null : user.id());
        log.setUsername(user == null ? null : user.username());
        log.setModuleName(moduleName);
        log.setOperationType(operationType);
        log.setRequestMethod(requestMethod);
        log.setRequestPath(requestPath);
        log.setRequestParams("");
        log.setResponseCode(responseCode);
        log.setOperationResult(result);
        log.setErrorMessage(errorMessage);
        log.setOperationAt(LocalDateTime.now());
        operationLogRepository.save(log);
    }

    private ImportExportTask buildTask(String taskType, String businessType, String fileName, String filePath, Long userId) {
        ImportExportTask task = new ImportExportTask();
        task.setTaskType(taskType);
        task.setBusinessType(businessType);
        task.setFileName(fileName == null ? businessType + ".xlsx" : fileName);
        task.setFilePath(filePath);
        task.setTaskStatus("success");
        task.setTotalCount(0);
        task.setSuccessCount(0);
        task.setFailCount(0);
        task.setCreatedBy(userId);
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());
        return task;
    }

    private Map<String, Object> taskMap(ImportExportTask task) {
        return mapOf("id", task.getId(), "task_type", task.getTaskType(), "business_type", task.getBusinessType(),
            "file_name", task.getFileName(), "file_path", task.getFilePath(), "task_status", task.getTaskStatus(),
            "total_count", task.getTotalCount(), "success_count", task.getSuccessCount(), "fail_count", task.getFailCount(),
            "error_report_path", nv(task.getErrorReportPath()), "created_at", task.getCreatedAt());
    }

    private void fillResident(Resident resident, Map<String, Object> payload) {
        resident.setRoomId(longValue(payload.get("room_id")));
        resident.setUserId(payload.get("user_id") == null ? null : longValue(payload.get("user_id")));
        resident.setResidentName(text(payload, "resident_name"));
        resident.setPhone((String) payload.get("phone"));
        resident.setIdCardNo((String) payload.get("id_card_no"));
        resident.setCheckInDate(date(payload.get("check_in_date")));
        resident.setCheckOutDate(date(payload.get("check_out_date")));
        resident.setIsPrimary(bool(payload.get("is_primary")) ? 1 : 0);
        resident.setResidentStatus(text(payload, "resident_status"));
        resident.setRemark((String) payload.get("remark"));
    }

    private void fillBillingPeriod(BillingPeriod item, Map<String, Object> payload) {
        item.setStartDate(date(payload.get("start_date")));
        item.setEndDate(date(payload.get("end_date")));
        item.setWaterUnitPrice(decimal(payload.get("water_unit_price")));
        item.setElectricityUnitPrice(decimal(payload.get("electricity_unit_price")));
        item.setRemark((String) payload.get("remark"));
    }

    private void fillMeterReading(MeterReading item, Map<String, Object> payload, BillingPeriod period, Long userId) {
        MeterReading previous = meterReadingRepository.findByRoomIdAndDeletedAtIsNull(item.getRoomId()).stream()
            .filter(existing -> !Objects.equals(existing.getId(), item.getId()))
            .filter(existing -> requireBillingPeriod(existing.getBillingPeriodId()).getStartDate().isBefore(period.getStartDate()))
            .max(Comparator.comparing(existing -> requireBillingPeriod(existing.getBillingPeriodId()).getStartDate()))
            .orElse(null);
        BigDecimal previousWater = previous == null ? decimal(payload.get("previous_water_reading")) : previous.getCurrentWaterReading();
        BigDecimal previousElectricity = previous == null ? decimal(payload.get("previous_electricity_reading")) : previous.getCurrentElectricityReading();
        BigDecimal currentWater = decimal(payload.get("current_water_reading"));
        BigDecimal currentElectricity = decimal(payload.get("current_electricity_reading"));
        BigDecimal waterUsage = currentWater.subtract(previousWater);
        BigDecimal electricityUsage = currentElectricity.subtract(previousElectricity);
        if (waterUsage.compareTo(BigDecimal.ZERO) < 0 || electricityUsage.compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException("本期读数不能小于上期读数");
        }
        item.setPreviousWaterReading(previousWater);
        item.setCurrentWaterReading(currentWater);
        item.setWaterUsage(waterUsage);
        item.setPreviousElectricityReading(previousElectricity);
        item.setCurrentElectricityReading(currentElectricity);
        item.setElectricityUsage(electricityUsage);
        item.setWaterUnitPrice(period.getWaterUnitPrice());
        item.setElectricityUnitPrice(period.getElectricityUnitPrice());
        item.setRecordedBy(userId);
        item.setRemark((String) payload.get("remark"));
    }

    private void upsertBill(MeterReading item) {
        UtilityBill bill = utilityBillRepository.findByMeterReadingId(item.getId()).orElseGet(UtilityBill::new);
        BigDecimal waterAmount = item.getWaterUsage().multiply(item.getWaterUnitPrice()).setScale(2, RoundingMode.HALF_UP);
        BigDecimal electricityAmount = item.getElectricityUsage().multiply(item.getElectricityUnitPrice()).setScale(2, RoundingMode.HALF_UP);
        bill.setBillingPeriodId(item.getBillingPeriodId());
        bill.setRoomId(item.getRoomId());
        bill.setMeterReadingId(item.getId());
        bill.setWaterAmount(waterAmount);
        bill.setElectricityAmount(electricityAmount);
        bill.setTotalAmount(waterAmount.add(electricityAmount));
        bill.setBillStatus("generated");
        bill.setGeneratedAt(LocalDateTime.now());
        if (bill.getCreatedAt() == null) {
            bill.setCreatedAt(LocalDateTime.now());
        }
        bill.setUpdatedAt(LocalDateTime.now());
        utilityBillRepository.save(bill);
    }

    private BillingPeriod requireBillingPeriod(Long id) {
        return billingPeriodRepository.findById(id).orElseThrow(() -> new BusinessException("账期不存在"));
    }

    private void assertDraft(BillingPeriod period) {
        if (!"draft".equals(period.getPeriodStatus())) {
            throw new BusinessException("已发布账期不允许修改");
        }
    }

    private User requireUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new BusinessException("用户不存在"));
    }

    private boolean isResident(CurrentUser user) {
        return user.roles().contains("resident") && !user.roles().contains("super_admin") && !user.roles().contains("building_admin");
    }

    private PageResponse<Map<String, Object>> page(List<Map<String, Object>> items, Map<String, String> query) {
        int page = query.get("page") == null ? 1 : Integer.parseInt(query.get("page"));
        int pageSize = query.get("page_size") == null ? 10 : Integer.parseInt(query.get("page_size"));
        int from = Math.max((page - 1) * pageSize, 0);
        int to = Math.min(from + pageSize, items.size());
        return new PageResponse<>(from >= items.size() ? List.of() : items.subList(from, to), items.size(), page, pageSize);
    }

    private boolean like(String source, String keyword) {
        return keyword == null || (source != null && source.toLowerCase(Locale.ROOT).contains(keyword.toLowerCase(Locale.ROOT)));
    }

    private LocalDate date(Object value) {
        if (value == null || value.toString().isBlank()) {
            return null;
        }
        return LocalDate.parse(value.toString());
    }

    private BigDecimal decimal(Object value) {
        if (value == null || value.toString().isBlank()) {
            return BigDecimal.ZERO;
        }
        return new BigDecimal(value.toString());
    }

    private Integer intValue(Object value) {
        return Integer.parseInt(value.toString());
    }

    private Long longValue(Object value) {
        return Long.parseLong(value.toString());
    }

    private boolean bool(Object value) {
        if (value == null) {
            return false;
        }
        if (value instanceof Boolean b) {
            return b;
        }
        return "1".equals(value.toString()) || "true".equalsIgnoreCase(value.toString());
    }

    private String text(Map<String, Object> payload, String key) {
        Object value = payload.get(key);
        if (value == null || value.toString().isBlank()) {
            throw new BusinessException(key + " 不能为空");
        }
        return value.toString();
    }

    private BigDecimal sumAmount(List<BigDecimal> values) {
        return values.stream().filter(Objects::nonNull).reduce(BigDecimal.ZERO, BigDecimal::add).setScale(2, RoundingMode.HALF_UP);
    }

    private String nv(String value) {
        return value == null ? "" : value;
    }

    private Map<String, Object> mapOf(Object... values) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i < values.length; i += 2) {
            map.put(values[i].toString(), values[i + 1]);
        }
        return map;
    }
}
