import request from '../utils/request';
import type { SessionUser } from '../stores/auth';

export interface PaginatedData<T> {
  list: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: SessionUser;
  permissions: string[];
  roles: string[];
  token_ttl: {
    access_seconds: number;
    refresh_seconds: number;
  };
}

export interface OptionItem {
  label: string;
  value: string | number;
}

export interface UserItem {
  id: number;
  username: string;
  email: string;
  phone: string;
  nickname: string;
  status: number;
  last_login_at?: string;
  role_codes: string[];
}

export interface RoleItem {
  id: number;
  role_code: string;
  role_name: string;
  description: string;
  status: number;
}

export interface PermissionItem {
  id: number;
  permission_code: string;
  permission_name: string;
  permission_type: string;
  parent_id?: number;
  path: string;
}

export interface RoomItem {
  id: number;
  room_no: string;
  floor_no: number;
  area: number;
  room_status: string;
  remark: string;
}

export interface ResidentItem {
  id: number;
  room_id: number;
  user_id?: number;
  resident_name: string;
  phone: string;
  id_card_no: string;
  check_in_date?: string;
  check_out_date?: string;
  is_primary: number;
  resident_status: string;
  remark: string;
  room_no: string;
}

export interface BillingPeriodItem {
  id: number;
  period_name: string;
  start_date: string;
  end_date: string;
  period_status: string;
  water_unit_price: number;
  electricity_unit_price: number;
  remark: string;
}

export interface MeterReadingItem {
  id: number;
  billing_period_id: number;
  room_id: number;
  room_no: string;
  previous_water_reading: number;
  current_water_reading: number;
  water_usage: number;
  previous_electricity_reading: number;
  current_electricity_reading: number;
  electricity_usage: number;
  water_unit_price: number;
  electricity_unit_price: number;
  remark: string;
}

export interface BillItem {
  id: number;
  billing_period_id: number;
  room_id: number;
  room_no: string;
  water_amount: number;
  electricity_amount: number;
  total_amount: number;
  bill_status: string;
  generated_at: string;
}

export interface BillSummary {
  billing_period_id: number;
  room_count: number;
  water_amount_total: number;
  electricity_amount_total: number;
  total_amount: number;
}

export interface BillCompareItem {
  room_id: number;
  room_no: string;
  current_water_amount: number;
  current_electricity_amount: number;
  current_total_amount: number;
  previous_water_amount: number;
  previous_electricity_amount: number;
  previous_total_amount: number;
  water_amount_change: number;
  electricity_amount_change: number;
  total_amount_change: number;
}

export interface BillCompareResponse {
  items: BillCompareItem[];
  current_total: number;
  previous_total: number;
  total_amount_diff: number;
}

export interface DashboardStats {
  room_total: number;
  occupied_room_total: number;
  vacant_room_total: number;
  resident_total: number;
  current_bill_count: number;
  current_water_amount: number;
  current_electricity_amount: number;
  current_total_amount: number;
}

export interface DashboardTrendItem {
  billing_period_id: number;
  period_name: string;
  total_amount: number;
}

export interface DashboardTopRoomItem {
  room_id: number;
  room_no: string;
  total_amount: number;
}

export interface SystemConfigItem {
  id: number;
  config_key: string;
  config_value: string;
  value_type: string;
  description: string;
}

export interface LoginLogItem {
  id: number;
  user_id?: number;
  login_account: string;
  login_result: number;
  ip: string;
  user_agent: string;
  fail_reason: string;
  login_at: string;
}

export interface OperationLogItem {
  id: number;
  username: string;
  module_name: string;
  operation_type: string;
  request_method: string;
  request_path: string;
  request_params: string;
  response_code: number;
  operation_result: number;
  error_message: string;
  operation_at: string;
}

export interface TaskItem {
  id: number;
  task_type: string;
  business_type: string;
  file_name: string;
  file_path: string;
  task_status: string;
  total_count: number;
  success_count: number;
  fail_count: number;
  error_report_path: string;
  created_at: string;
}

function ensureArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function ensurePaginated<T>(value: unknown): PaginatedData<T> {
  const payload = value && typeof value === 'object' ? (value as Partial<PaginatedData<T>>) : {};
  return {
    list: ensureArray<T>(payload.list),
    total: typeof payload.total === 'number' ? payload.total : 0,
    page: typeof payload.page === 'number' ? payload.page : 1,
    page_size: typeof payload.page_size === 'number' ? payload.page_size : 10,
  };
}

function ensureObject<T extends object>(value: unknown, fallback: T): T {
  return value && typeof value === 'object' && !Array.isArray(value) ? ({ ...fallback, ...(value as Partial<T>) } as T) : fallback;
}

export async function login(payload: { account: string; password: string }) {
  return request.post<any, LoginResponse>('/auth/login', payload);
}

export async function fetchMe() {
  return request.get<any, SessionUser>('/auth/me');
}

export async function logout() {
  return request.post<any, Record<string, never>>('/auth/logout');
}

export async function listUsers(params: Record<string, unknown>) {
  return ensurePaginated<UserItem>(await request.get<any, PaginatedData<UserItem>>('/users', { params }));
}

export async function createUser(payload: Record<string, unknown>) {
  return request.post('/users', payload);
}

export async function updateUser(id: number, payload: Record<string, unknown>) {
  return request.put(`/users/${id}`, payload);
}

export async function toggleUserStatus(id: number, status: number) {
  return request.patch(`/users/${id}/status`, { status });
}

export async function resetUserPassword(id: number, newPassword: string) {
  return request.post(`/users/${id}/reset-password`, { new_password: newPassword });
}

export async function assignUserRoles(id: number, roleIds: number[]) {
  return request.post(`/users/${id}/roles`, { role_ids: roleIds });
}

export async function deleteUser(id: number) {
  return request.delete(`/users/${id}`);
}

export async function listRoles() {
  return ensureArray<RoleItem>(await request.get<any, RoleItem[]>('/roles'));
}

export async function createRole(payload: Record<string, unknown>) {
  return request.post('/roles', payload);
}

export async function updateRole(id: number, payload: Record<string, unknown>) {
  return request.put(`/roles/${id}`, payload);
}

export async function deleteRole(id: number) {
  return request.delete(`/roles/${id}`);
}

export async function listPermissions() {
  return ensureArray<PermissionItem>(await request.get<any, PermissionItem[]>('/permissions'));
}

export async function assignRolePermissions(id: number, permissionIds: number[]) {
  return request.post(`/roles/${id}/permissions`, { permission_ids: permissionIds });
}

export async function listRooms(params: Record<string, unknown>) {
  return ensurePaginated<RoomItem>(await request.get<any, PaginatedData<RoomItem>>('/rooms', { params }));
}

export async function createRoom(payload: Record<string, unknown>) {
  return request.post('/rooms', payload);
}

export async function updateRoom(id: number, payload: Record<string, unknown>) {
  return request.put(`/rooms/${id}`, payload);
}

export async function deleteRoom(id: number) {
  return request.delete(`/rooms/${id}`);
}

export async function listResidents(params: Record<string, unknown>) {
  return ensurePaginated<ResidentItem>(await request.get<any, PaginatedData<ResidentItem>>('/residents', { params }));
}

export async function createResident(payload: Record<string, unknown>) {
  return request.post('/residents', payload);
}

export async function updateResident(id: number, payload: Record<string, unknown>) {
  return request.put(`/residents/${id}`, payload);
}

export async function deleteResident(id: number) {
  return request.delete(`/residents/${id}`);
}

export async function listBillingPeriods(params: Record<string, unknown>) {
  return ensurePaginated<BillingPeriodItem>(await request.get<any, PaginatedData<BillingPeriodItem>>('/billing-periods', { params }));
}

export async function createBillingPeriod(payload: Record<string, unknown>) {
  return request.post('/billing-periods', payload);
}

export async function updateBillingPeriod(id: number, payload: Record<string, unknown>) {
  return request.put(`/billing-periods/${id}`, payload);
}

export async function deleteBillingPeriod(id: number) {
  return request.delete(`/billing-periods/${id}`);
}

export async function publishBillingPeriod(id: number) {
  return request.patch(`/billing-periods/${id}/publish`);
}

export async function revertBillingPeriod(id: number) {
  return request.patch(`/billing-periods/${id}/revert`);
}

export async function listMeterReadings(params: Record<string, unknown>) {
  return ensurePaginated<MeterReadingItem>(await request.get<any, PaginatedData<MeterReadingItem>>('/meter-readings', { params }));
}

export async function createMeterReading(payload: Record<string, unknown>) {
  return request.post('/meter-readings', payload);
}

export async function updateMeterReading(id: number, payload: Record<string, unknown>) {
  return request.put(`/meter-readings/${id}`, payload);
}

export async function deleteMeterReading(id: number) {
  return request.delete(`/meter-readings/${id}`);
}

export async function listBills(params: Record<string, unknown>) {
  return ensurePaginated<BillItem>(await request.get<any, PaginatedData<BillItem>>('/bills', { params }));
}

export async function fetchBillSummary(billingPeriodId: number) {
  return ensureObject<BillSummary>(
    await request.get<any, BillSummary>('/bills/summary', {
      params: { billing_period_id: billingPeriodId },
    }),
    {
      billing_period_id: billingPeriodId,
      room_count: 0,
      water_amount_total: 0,
      electricity_amount_total: 0,
      total_amount: 0,
    },
  );
}

export async function fetchBillCompare(previousPeriodId: number, currentPeriodId: number) {
  return ensureObject<BillCompareResponse>(
    await request.get<any, BillCompareResponse>('/bills/compare', {
      params: {
        previous_period_id: previousPeriodId,
        current_period_id: currentPeriodId,
      },
    }),
    {
      items: [],
      current_total: 0,
      previous_total: 0,
      total_amount_diff: 0,
    },
  );
}

export async function fetchDashboardStats() {
  return ensureObject<DashboardStats>(await request.get<any, DashboardStats>('/dashboard/stats'), {
    room_total: 0,
    occupied_room_total: 0,
    vacant_room_total: 0,
    resident_total: 0,
    current_bill_count: 0,
    current_water_amount: 0,
    current_electricity_amount: 0,
    current_total_amount: 0,
  });
}

export async function fetchDashboardTrends() {
  return ensureArray<DashboardTrendItem>(await request.get<any, DashboardTrendItem[]>('/dashboard/trends'));
}

export async function fetchDashboardTopRooms() {
  return ensureArray<DashboardTopRoomItem>(await request.get<any, DashboardTopRoomItem[]>('/dashboard/top-rooms'));
}

export async function listSystemConfigs() {
  return ensureArray<SystemConfigItem>(await request.get<any, SystemConfigItem[]>('/system-configs'));
}

export async function updateSystemConfigs(items: Array<Record<string, unknown>>) {
  return request.put('/system-configs', { items });
}

export async function listLoginLogs(params: Record<string, unknown>) {
  return ensurePaginated<LoginLogItem>(await request.get<any, PaginatedData<LoginLogItem>>('/login-logs', { params }));
}

export async function listOperationLogs(params: Record<string, unknown>) {
  return ensurePaginated<OperationLogItem>(await request.get<any, PaginatedData<OperationLogItem>>('/operation-logs', { params }));
}

export async function listTasks(params: Record<string, unknown>) {
  return ensurePaginated<TaskItem>(await request.get<any, PaginatedData<TaskItem>>('/import-export-tasks', { params }));
}

export async function importBusinessData(businessType: string, file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return request.post<any, TaskItem>(`/import/${businessType}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

export async function exportBusinessData(businessType: string, params: Record<string, unknown>) {
  return request.get<any, TaskItem>(`/export/${businessType}`, { params });
}
