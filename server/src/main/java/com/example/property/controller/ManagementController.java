package com.example.property.controller;

import com.example.property.common.ApiResponse;
import com.example.property.common.PageResponse;
import com.example.property.security.CurrentUser;
import com.example.property.service.CrudService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class ManagementController {

    private final CrudService crudService;

    public ManagementController(CrudService crudService) {
        this.crudService = crudService;
    }

    @PreAuthorize("hasAuthority('user:list')")
    @GetMapping("/users")
    public ApiResponse<PageResponse<Map<String, Object>>> listUsers(@RequestParam Map<String, String> query) { return ApiResponse.success(crudService.listUsers(query)); }

    @PreAuthorize("hasAuthority('user:create')")
    @PostMapping("/users")
    public ApiResponse<Void> createUser(@RequestBody Map<String, Object> payload) { crudService.createUser(payload); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('user:update')")
    @PutMapping("/users/{id}")
    public ApiResponse<Void> updateUser(@PathVariable Long id, @RequestBody Map<String, Object> payload) { crudService.updateUser(id, payload); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('user:toggle-status')")
    @PatchMapping("/users/{id}/status")
    public ApiResponse<Void> toggleUserStatus(@PathVariable Long id, @RequestBody Map<String, Object> payload) { crudService.toggleUserStatus(id, Integer.parseInt(payload.get("status").toString())); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('user:reset-password')")
    @PostMapping("/users/{id}/reset-password")
    public ApiResponse<Void> resetUserPassword(@PathVariable Long id, @RequestBody Map<String, Object> payload) { crudService.resetUserPassword(id, payload.get("new_password").toString()); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('user:assign-role')")
    @PostMapping("/users/{id}/roles")
    public ApiResponse<Void> assignUserRoles(@PathVariable Long id, @RequestBody Map<String, Object> payload) { crudService.assignUserRoles(id, ((List<?>) payload.get("role_ids")).stream().map(item -> Long.parseLong(item.toString())).toList()); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('user:delete')")
    @DeleteMapping("/users/{id}")
    public ApiResponse<Void> deleteUser(@PathVariable Long id) { crudService.deleteUser(id); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('role:list')")
    @GetMapping("/roles")
    public ApiResponse<List<Map<String, Object>>> listRoles() { return ApiResponse.success(crudService.listRoles()); }

    @PreAuthorize("hasAuthority('role:create')")
    @PostMapping("/roles")
    public ApiResponse<Void> createRole(@RequestBody Map<String, Object> payload) { crudService.createRole(payload); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('role:update')")
    @PutMapping("/roles/{id}")
    public ApiResponse<Void> updateRole(@PathVariable Long id, @RequestBody Map<String, Object> payload) { crudService.updateRole(id, payload); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('role:delete')")
    @DeleteMapping("/roles/{id}")
    public ApiResponse<Void> deleteRole(@PathVariable Long id) { crudService.deleteRole(id); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('role:assign-permission')")
    @PostMapping("/roles/{id}/permissions")
    public ApiResponse<Void> assignRolePermissions(@PathVariable Long id, @RequestBody Map<String, Object> payload) { crudService.assignRolePermissions(id, ((List<?>) payload.get("permission_ids")).stream().map(item -> Long.parseLong(item.toString())).toList()); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('permission:list')")
    @GetMapping("/permissions")
    public ApiResponse<List<Map<String, Object>>> listPermissions() { return ApiResponse.success(crudService.listPermissions()); }

    @PreAuthorize("hasAuthority('room:list')")
    @GetMapping("/rooms")
    public ApiResponse<PageResponse<Map<String, Object>>> listRooms(@RequestParam Map<String, String> query) { return ApiResponse.success(crudService.listRooms(query)); }

    @PreAuthorize("hasAuthority('room:create')")
    @PostMapping("/rooms")
    public ApiResponse<Void> createRoom(@RequestBody Map<String, Object> payload) { crudService.createRoom(payload); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('room:update')")
    @PutMapping("/rooms/{id}")
    public ApiResponse<Void> updateRoom(@PathVariable Long id, @RequestBody Map<String, Object> payload) { crudService.updateRoom(id, payload); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('room:delete')")
    @DeleteMapping("/rooms/{id}")
    public ApiResponse<Void> deleteRoom(@PathVariable Long id) { crudService.deleteRoom(id); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('resident:list')")
    @GetMapping("/residents")
    public ApiResponse<PageResponse<Map<String, Object>>> listResidents(@RequestParam Map<String, String> query) { return ApiResponse.success(crudService.listResidents(query)); }

    @PreAuthorize("hasAuthority('resident:create')")
    @PostMapping("/residents")
    public ApiResponse<Void> createResident(@RequestBody Map<String, Object> payload) { crudService.createResident(payload); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('resident:update')")
    @PutMapping("/residents/{id}")
    public ApiResponse<Void> updateResident(@PathVariable Long id, @RequestBody Map<String, Object> payload) { crudService.updateResident(id, payload); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('resident:delete')")
    @DeleteMapping("/residents/{id}")
    public ApiResponse<Void> deleteResident(@PathVariable Long id) { crudService.deleteResident(id); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('billing-period:list')")
    @GetMapping("/billing-periods")
    public ApiResponse<PageResponse<Map<String, Object>>> listBillingPeriods(@RequestParam Map<String, String> query) { return ApiResponse.success(crudService.listBillingPeriods(query)); }

    @PreAuthorize("hasAuthority('billing-period:create')")
    @PostMapping("/billing-periods")
    public ApiResponse<Void> createBillingPeriod(@RequestBody Map<String, Object> payload, @AuthenticationPrincipal CurrentUser user) { crudService.createBillingPeriod(payload, user); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('billing-period:update')")
    @PutMapping("/billing-periods/{id}")
    public ApiResponse<Void> updateBillingPeriod(@PathVariable Long id, @RequestBody Map<String, Object> payload) { crudService.updateBillingPeriod(id, payload); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('billing-period:delete')")
    @DeleteMapping("/billing-periods/{id}")
    public ApiResponse<Void> deleteBillingPeriod(@PathVariable Long id) { crudService.deleteBillingPeriod(id); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('billing-period:publish')")
    @PatchMapping("/billing-periods/{id}/publish")
    public ApiResponse<Void> publishBillingPeriod(@PathVariable Long id) { crudService.publishBillingPeriod(id); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('billing-period:revert')")
    @PatchMapping("/billing-periods/{id}/revert")
    public ApiResponse<Void> revertBillingPeriod(@PathVariable Long id) { crudService.revertBillingPeriod(id); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('meter-reading:list')")
    @GetMapping("/meter-readings")
    public ApiResponse<PageResponse<Map<String, Object>>> listMeterReadings(@RequestParam Map<String, String> query, @AuthenticationPrincipal CurrentUser user) { return ApiResponse.success(crudService.listMeterReadings(query, user)); }

    @PreAuthorize("hasAuthority('meter-reading:create')")
    @PostMapping("/meter-readings")
    public ApiResponse<Void> createMeterReading(@RequestBody Map<String, Object> payload, @AuthenticationPrincipal CurrentUser user) { crudService.createMeterReading(payload, user); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('meter-reading:update')")
    @PutMapping("/meter-readings/{id}")
    public ApiResponse<Void> updateMeterReading(@PathVariable Long id, @RequestBody Map<String, Object> payload, @AuthenticationPrincipal CurrentUser user) { crudService.updateMeterReading(id, payload, user); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('meter-reading:delete')")
    @DeleteMapping("/meter-readings/{id}")
    public ApiResponse<Void> deleteMeterReading(@PathVariable Long id) { crudService.deleteMeterReading(id); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('bill:list')")
    @GetMapping("/bills")
    public ApiResponse<PageResponse<Map<String, Object>>> listBills(@RequestParam Map<String, String> query, @AuthenticationPrincipal CurrentUser user) { return ApiResponse.success(crudService.listBills(query, user)); }

    @PreAuthorize("hasAuthority('bill:summary')")
    @GetMapping("/bills/summary")
    public ApiResponse<Map<String, Object>> billSummary(@RequestParam("billing_period_id") Long billingPeriodId) { return ApiResponse.success(crudService.billSummary(billingPeriodId)); }

    @PreAuthorize("hasAuthority('bill:compare')")
    @GetMapping("/bills/compare")
    public ApiResponse<Map<String, Object>> billCompare(@RequestParam("previous_period_id") Long previousPeriodId, @RequestParam("current_period_id") Long currentPeriodId) { return ApiResponse.success(crudService.billCompare(previousPeriodId, currentPeriodId)); }

    @PreAuthorize("hasAuthority('dashboard:view')")
    @GetMapping("/dashboard/stats")
    public ApiResponse<Map<String, Object>> dashboardStats() { return ApiResponse.success(crudService.dashboardStats()); }

    @PreAuthorize("hasAuthority('dashboard:view')")
    @GetMapping("/dashboard/trends")
    public ApiResponse<List<Map<String, Object>>> dashboardTrends() { return ApiResponse.success(crudService.dashboardTrends()); }

    @PreAuthorize("hasAuthority('dashboard:view')")
    @GetMapping("/dashboard/top-rooms")
    public ApiResponse<List<Map<String, Object>>> dashboardTopRooms() { return ApiResponse.success(crudService.dashboardTopRooms()); }

    @PreAuthorize("hasAuthority('system-config:list')")
    @GetMapping("/system-configs")
    public ApiResponse<List<Map<String, Object>>> listSystemConfigs() { return ApiResponse.success(crudService.listSystemConfigs()); }

    @PreAuthorize("hasAuthority('system-config:update')")
    @PutMapping("/system-configs")
    public ApiResponse<Void> updateSystemConfigs(@RequestBody Map<String, Object> payload, @AuthenticationPrincipal CurrentUser user) { crudService.updateSystemConfigs((List<Map<String, Object>>) payload.get("items"), user); return ApiResponse.success(); }

    @PreAuthorize("hasAuthority('login-log:list')")
    @GetMapping("/login-logs")
    public ApiResponse<PageResponse<Map<String, Object>>> listLoginLogs(@RequestParam Map<String, String> query) { return ApiResponse.success(crudService.listLoginLogs(query)); }

    @PreAuthorize("hasAuthority('operation-log:list')")
    @GetMapping("/operation-logs")
    public ApiResponse<PageResponse<Map<String, Object>>> listOperationLogs(@RequestParam Map<String, String> query) { return ApiResponse.success(crudService.listOperationLogs(query)); }

    @PreAuthorize("hasAuthority('import-export:task-list')")
    @GetMapping("/import-export-tasks")
    public ApiResponse<PageResponse<Map<String, Object>>> listTasks(@RequestParam Map<String, String> query) { return ApiResponse.success(crudService.listTasks(query)); }

    @PreAuthorize("hasAuthority('import:execute')")
    @PostMapping("/import/{businessType}")
    public ApiResponse<Map<String, Object>> importBusinessData(@PathVariable String businessType, @RequestParam("file") MultipartFile file, @AuthenticationPrincipal CurrentUser user) { return ApiResponse.success(crudService.createImportTask(businessType, file, user)); }

    @PreAuthorize("hasAuthority('export:execute')")
    @GetMapping("/export/{businessType}")
    public ApiResponse<Map<String, Object>> exportBusinessData(@PathVariable String businessType, @AuthenticationPrincipal CurrentUser user) { return ApiResponse.success(crudService.createExportTask(businessType, user)); }
}
