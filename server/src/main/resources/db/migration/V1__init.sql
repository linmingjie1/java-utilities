CREATE TABLE IF NOT EXISTS users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  email VARCHAR(128) NULL,
  phone VARCHAR(32) NULL,
  nickname VARCHAR(64) NULL,
  status TINYINT NOT NULL DEFAULT 1,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  deleted_at DATETIME NULL,
  UNIQUE KEY uk_users_username (username, deleted_at),
  UNIQUE KEY uk_users_email (email, deleted_at),
  UNIQUE KEY uk_users_phone (phone, deleted_at),
  KEY idx_users_status (status)
);

CREATE TABLE IF NOT EXISTS roles (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  role_code VARCHAR(64) NOT NULL,
  role_name VARCHAR(64) NOT NULL,
  description VARCHAR(255) NULL,
  status TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uk_roles_role_code (role_code)
);

CREATE TABLE IF NOT EXISTS permissions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  permission_code VARCHAR(128) NOT NULL,
  permission_name VARCHAR(128) NOT NULL,
  permission_type VARCHAR(32) NOT NULL,
  parent_id BIGINT NULL,
  path VARCHAR(255) NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uk_permissions_permission_code (permission_code),
  KEY idx_permissions_parent_id (parent_id)
);

CREATE TABLE IF NOT EXISTS user_roles (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  role_id BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  UNIQUE KEY uk_user_roles_user_role (user_id, role_id),
  CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE IF NOT EXISTS role_permissions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  role_id BIGINT NOT NULL,
  permission_id BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  UNIQUE KEY uk_role_permissions_role_permission (role_id, permission_id),
  CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES roles(id),
  CONSTRAINT fk_role_permissions_permission FOREIGN KEY (permission_id) REFERENCES permissions(id)
);

CREATE TABLE IF NOT EXISTS rooms (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  room_no VARCHAR(32) NOT NULL,
  floor_no INT NOT NULL,
  area DECIMAL(10,2) NULL,
  room_status VARCHAR(32) NOT NULL,
  remark VARCHAR(255) NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  deleted_at DATETIME NULL,
  UNIQUE KEY uk_rooms_room_no (room_no, deleted_at),
  KEY idx_rooms_floor_no (floor_no),
  KEY idx_rooms_room_status (room_status)
);

CREATE TABLE IF NOT EXISTS residents (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  room_id BIGINT NOT NULL,
  user_id BIGINT NULL,
  resident_name VARCHAR(64) NOT NULL,
  phone VARCHAR(32) NULL,
  id_card_no VARCHAR(64) NULL,
  check_in_date DATE NULL,
  check_out_date DATE NULL,
  is_primary TINYINT NOT NULL DEFAULT 1,
  resident_status VARCHAR(32) NOT NULL,
  remark VARCHAR(255) NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  deleted_at DATETIME NULL,
  KEY idx_residents_room_id (room_id),
  KEY idx_residents_user_id (user_id),
  KEY idx_residents_phone (phone),
  KEY idx_residents_status (resident_status),
  CONSTRAINT fk_residents_room FOREIGN KEY (room_id) REFERENCES rooms(id),
  CONSTRAINT fk_residents_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS billing_periods (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  period_name VARCHAR(64) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  period_status VARCHAR(32) NOT NULL,
  water_unit_price DECIMAL(10,4) NOT NULL,
  electricity_unit_price DECIMAL(10,4) NOT NULL,
  remark VARCHAR(255) NULL,
  created_by BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uk_billing_periods_period_name (period_name),
  KEY idx_billing_periods_status (period_status),
  KEY idx_billing_periods_start_end (start_date, end_date),
  CONSTRAINT fk_billing_periods_created_by FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS meter_readings (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  billing_period_id BIGINT NOT NULL,
  room_id BIGINT NOT NULL,
  previous_water_reading DECIMAL(12,2) NOT NULL,
  current_water_reading DECIMAL(12,2) NOT NULL,
  water_usage DECIMAL(12,2) NOT NULL,
  previous_electricity_reading DECIMAL(12,2) NOT NULL,
  current_electricity_reading DECIMAL(12,2) NOT NULL,
  electricity_usage DECIMAL(12,2) NOT NULL,
  water_unit_price DECIMAL(10,4) NOT NULL,
  electricity_unit_price DECIMAL(10,4) NOT NULL,
  recorded_by BIGINT NOT NULL,
  remark VARCHAR(255) NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  deleted_at DATETIME NULL,
  UNIQUE KEY uk_meter_readings_period_room (billing_period_id, room_id, deleted_at),
  KEY idx_meter_readings_room_id (room_id),
  KEY idx_meter_readings_recorded_by (recorded_by),
  CONSTRAINT fk_meter_readings_period FOREIGN KEY (billing_period_id) REFERENCES billing_periods(id),
  CONSTRAINT fk_meter_readings_room FOREIGN KEY (room_id) REFERENCES rooms(id),
  CONSTRAINT fk_meter_readings_user FOREIGN KEY (recorded_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS utility_bills (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  billing_period_id BIGINT NOT NULL,
  room_id BIGINT NOT NULL,
  meter_reading_id BIGINT NOT NULL,
  water_amount DECIMAL(12,2) NOT NULL,
  electricity_amount DECIMAL(12,2) NOT NULL,
  total_amount DECIMAL(12,2) NOT NULL,
  bill_status VARCHAR(32) NOT NULL,
  generated_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uk_utility_bills_period_room (billing_period_id, room_id),
  UNIQUE KEY uk_utility_bills_meter_reading_id (meter_reading_id),
  KEY idx_utility_bills_room_id (room_id),
  KEY idx_utility_bills_total_amount (total_amount),
  CONSTRAINT fk_utility_bills_period FOREIGN KEY (billing_period_id) REFERENCES billing_periods(id),
  CONSTRAINT fk_utility_bills_room FOREIGN KEY (room_id) REFERENCES rooms(id),
  CONSTRAINT fk_utility_bills_meter_reading FOREIGN KEY (meter_reading_id) REFERENCES meter_readings(id)
);

CREATE TABLE IF NOT EXISTS system_configs (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  config_key VARCHAR(128) NOT NULL,
  config_value TEXT NOT NULL,
  value_type VARCHAR(32) NOT NULL,
  description VARCHAR(255) NULL,
  updated_by BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uk_system_configs_key (config_key),
  CONSTRAINT fk_system_configs_updated_by FOREIGN KEY (updated_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS login_logs (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NULL,
  login_account VARCHAR(128) NOT NULL,
  login_result TINYINT NOT NULL,
  ip VARCHAR(64) NULL,
  user_agent VARCHAR(512) NULL,
  fail_reason VARCHAR(255) NULL,
  login_at DATETIME NOT NULL,
  KEY idx_login_logs_user_id (user_id),
  KEY idx_login_logs_result (login_result),
  KEY idx_login_logs_login_at (login_at)
);

CREATE TABLE IF NOT EXISTS operation_logs (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NULL,
  username VARCHAR(64) NULL,
  module_name VARCHAR(64) NOT NULL,
  operation_type VARCHAR(64) NOT NULL,
  request_method VARCHAR(16) NULL,
  request_path VARCHAR(255) NULL,
  request_params TEXT NULL,
  response_code INT NULL,
  operation_result TINYINT NOT NULL,
  error_message VARCHAR(255) NULL,
  operation_at DATETIME NOT NULL,
  KEY idx_operation_logs_user_id (user_id),
  KEY idx_operation_logs_module_name (module_name),
  KEY idx_operation_logs_operation_at (operation_at)
);

CREATE TABLE IF NOT EXISTS import_export_tasks (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  task_type VARCHAR(32) NOT NULL,
  business_type VARCHAR(32) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(512) NULL,
  task_status VARCHAR(32) NOT NULL,
  total_count INT NOT NULL DEFAULT 0,
  success_count INT NOT NULL DEFAULT 0,
  fail_count INT NOT NULL DEFAULT 0,
  error_report_path VARCHAR(512) NULL,
  created_by BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_import_export_tasks_created_by FOREIGN KEY (created_by) REFERENCES users(id)
);

INSERT INTO users (id, username, password_hash, email, phone, nickname, status, created_at, updated_at)
VALUES (1, 'admin', '$2a$10$PMs8I2wAk2X2EhR7FJY2v.Zg2Cf9s58DrGxwcLgp10InmDf6Acssu', 'admin@example.com', '13800000000', '超级管理员', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE updated_at = VALUES(updated_at);

INSERT INTO roles (id, role_code, role_name, description, status, created_at, updated_at)
VALUES
  (1, 'super_admin', '超级管理员', '系统最高权限', 1, NOW(), NOW()),
  (2, 'building_admin', '楼栋管理员', '楼栋业务管理', 1, NOW(), NOW()),
  (3, 'resident', '住户', '住户自助查看', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE role_name = VALUES(role_name), description = VALUES(description), status = VALUES(status), updated_at = VALUES(updated_at);

INSERT INTO permissions (id, permission_code, permission_name, permission_type, parent_id, path, created_at, updated_at)
VALUES
  (1, 'dashboard', '仪表盘', 'menu', NULL, '/dashboard', NOW(), NOW()),
  (2, 'dashboard:view', '查看仪表盘', 'api', 1, 'GET /api/v1/dashboard/*', NOW(), NOW()),
  (3, 'user', '用户管理', 'menu', NULL, '/users', NOW(), NOW()),
  (4, 'user:list', '用户列表', 'api', 3, 'GET /api/v1/users', NOW(), NOW()),
  (5, 'user:create', '创建用户', 'api', 3, 'POST /api/v1/users', NOW(), NOW()),
  (6, 'user:update', '编辑用户', 'api', 3, 'PUT /api/v1/users/:id', NOW(), NOW()),
  (7, 'user:delete', '删除用户', 'api', 3, 'DELETE /api/v1/users/:id', NOW(), NOW()),
  (8, 'user:toggle-status', '启用禁用用户', 'api', 3, 'PATCH /api/v1/users/:id/status', NOW(), NOW()),
  (9, 'user:reset-password', '重置密码', 'api', 3, 'POST /api/v1/users/:id/reset-password', NOW(), NOW()),
  (10, 'user:assign-role', '分配角色', 'api', 3, 'POST /api/v1/users/:id/roles', NOW(), NOW()),
  (11, 'role', '角色管理', 'menu', NULL, '/roles', NOW(), NOW()),
  (12, 'role:list', '角色列表', 'api', 11, 'GET /api/v1/roles', NOW(), NOW()),
  (13, 'role:create', '创建角色', 'api', 11, 'POST /api/v1/roles', NOW(), NOW()),
  (14, 'role:update', '编辑角色', 'api', 11, 'PUT /api/v1/roles/:id', NOW(), NOW()),
  (15, 'role:delete', '删除角色', 'api', 11, 'DELETE /api/v1/roles/:id', NOW(), NOW()),
  (16, 'role:assign-permission', '分配权限', 'api', 11, 'POST /api/v1/roles/:id/permissions', NOW(), NOW()),
  (17, 'permission:list', '权限列表', 'api', 11, 'GET /api/v1/permissions', NOW(), NOW()),
  (18, 'room', '房间管理', 'menu', NULL, '/rooms', NOW(), NOW()),
  (19, 'room:list', '房间列表', 'api', 18, 'GET /api/v1/rooms', NOW(), NOW()),
  (20, 'room:create', '创建房间', 'api', 18, 'POST /api/v1/rooms', NOW(), NOW()),
  (21, 'room:update', '编辑房间', 'api', 18, 'PUT /api/v1/rooms/:id', NOW(), NOW()),
  (22, 'room:delete', '删除房间', 'api', 18, 'DELETE /api/v1/rooms/:id', NOW(), NOW()),
  (23, 'resident', '住户管理', 'menu', NULL, '/residents', NOW(), NOW()),
  (24, 'resident:list', '住户列表', 'api', 23, 'GET /api/v1/residents', NOW(), NOW()),
  (25, 'resident:create', '创建住户', 'api', 23, 'POST /api/v1/residents', NOW(), NOW()),
  (26, 'resident:update', '编辑住户', 'api', 23, 'PUT /api/v1/residents/:id', NOW(), NOW()),
  (27, 'resident:delete', '删除住户', 'api', 23, 'DELETE /api/v1/residents/:id', NOW(), NOW()),
  (28, 'billing-period', '账期管理', 'menu', NULL, '/billing-periods', NOW(), NOW()),
  (29, 'billing-period:list', '账期列表', 'api', 28, 'GET /api/v1/billing-periods', NOW(), NOW()),
  (30, 'billing-period:create', '创建账期', 'api', 28, 'POST /api/v1/billing-periods', NOW(), NOW()),
  (31, 'billing-period:update', '编辑账期', 'api', 28, 'PUT /api/v1/billing-periods/:id', NOW(), NOW()),
  (32, 'billing-period:delete', '删除账期', 'api', 28, 'DELETE /api/v1/billing-periods/:id', NOW(), NOW()),
  (33, 'billing-period:publish', '发布账期', 'api', 28, 'PATCH /api/v1/billing-periods/:id/publish', NOW(), NOW()),
  (34, 'billing-period:revert', '回退账期', 'api', 28, 'PATCH /api/v1/billing-periods/:id/revert', NOW(), NOW()),
  (35, 'meter-reading', '抄表管理', 'menu', NULL, '/meter-readings', NOW(), NOW()),
  (36, 'meter-reading:list', '抄表列表', 'api', 35, 'GET /api/v1/meter-readings', NOW(), NOW()),
  (37, 'meter-reading:create', '录入抄表', 'api', 35, 'POST /api/v1/meter-readings', NOW(), NOW()),
  (38, 'meter-reading:update', '编辑抄表', 'api', 35, 'PUT /api/v1/meter-readings/:id', NOW(), NOW()),
  (39, 'meter-reading:delete', '删除抄表', 'api', 35, 'DELETE /api/v1/meter-readings/:id', NOW(), NOW()),
  (40, 'bill', '账单管理', 'menu', NULL, '/bills', NOW(), NOW()),
  (41, 'bill:list', '账单列表', 'api', 40, 'GET /api/v1/bills', NOW(), NOW()),
  (42, 'bill:summary', '账单汇总', 'api', 40, 'GET /api/v1/bills/summary', NOW(), NOW()),
  (43, 'bill:compare', '两期对比', 'api', 40, 'GET /api/v1/bills/compare', NOW(), NOW()),
  (44, 'system-config', '系统配置', 'menu', NULL, '/system-config', NOW(), NOW()),
  (45, 'system-config:list', '配置列表', 'api', 44, 'GET /api/v1/system-configs', NOW(), NOW()),
  (46, 'system-config:update', '更新配置', 'api', 44, 'PUT /api/v1/system-configs', NOW(), NOW()),
  (47, 'log', '日志管理', 'menu', NULL, '/logs', NOW(), NOW()),
  (48, 'login-log:list', '登录日志', 'api', 47, 'GET /api/v1/login-logs', NOW(), NOW()),
  (49, 'operation-log:list', '操作日志', 'api', 47, 'GET /api/v1/operation-logs', NOW(), NOW()),
  (50, 'import-export', '导入导出', 'menu', NULL, '/import-export', NOW(), NOW()),
  (51, 'import:execute', '执行导入', 'api', 50, 'POST /api/v1/import/:type', NOW(), NOW()),
  (52, 'export:execute', '执行导出', 'api', 50, 'GET /api/v1/export/:type', NOW(), NOW()),
  (53, 'import-export:task-list', '任务列表', 'api', 50, 'GET /api/v1/import-export-tasks', NOW(), NOW())
ON DUPLICATE KEY UPDATE permission_name = VALUES(permission_name), permission_type = VALUES(permission_type), parent_id = VALUES(parent_id), path = VALUES(path), updated_at = VALUES(updated_at);

INSERT INTO user_roles (user_id, role_id, created_at)
VALUES (1, 1, NOW())
ON DUPLICATE KEY UPDATE created_at = VALUES(created_at);

INSERT INTO role_permissions (role_id, permission_id, created_at)
SELECT 1, id, NOW() FROM permissions
ON DUPLICATE KEY UPDATE created_at = VALUES(created_at);

INSERT INTO role_permissions (role_id, permission_id, created_at)
SELECT 2, p.id, NOW()
FROM permissions p
WHERE p.permission_code IN (
  'dashboard','dashboard:view',
  'room','room:list','room:create','room:update','room:delete',
  'resident','resident:list','resident:create','resident:update','resident:delete',
  'billing-period','billing-period:list','billing-period:create','billing-period:update','billing-period:delete','billing-period:publish',
  'meter-reading','meter-reading:list','meter-reading:create','meter-reading:update','meter-reading:delete',
  'bill','bill:list','bill:summary','bill:compare',
  'log','login-log:list','operation-log:list',
  'import-export','import:execute','export:execute','import-export:task-list'
)
ON DUPLICATE KEY UPDATE created_at = VALUES(created_at);

INSERT INTO role_permissions (role_id, permission_id, created_at)
SELECT 3, p.id, NOW()
FROM permissions p
WHERE p.permission_code IN (
  'dashboard','dashboard:view',
  'room','room:list',
  'resident','resident:list',
  'billing-period','billing-period:list',
  'meter-reading','meter-reading:list',
  'bill','bill:list'
)
ON DUPLICATE KEY UPDATE created_at = VALUES(created_at);

INSERT INTO system_configs (config_key, config_value, value_type, description, updated_by, created_at, updated_at)
VALUES
  ('system.register.enabled', 'true', 'bool', '是否开放注册', 1, NOW(), NOW()),
  ('billing.default.water_unit_price', '3.5000', 'decimal', '默认水价', 1, NOW(), NOW()),
  ('billing.default.electricity_unit_price', '0.8000', 'decimal', '默认电价', 1, NOW(), NOW()),
  ('billing.period.rule', 'calendar_month', 'string', '账期规则', 1, NOW(), NOW()),
  ('system.default_register_role', 'resident', 'string', '默认注册角色', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE config_value = VALUES(config_value), value_type = VALUES(value_type), description = VALUES(description), updated_by = VALUES(updated_by), updated_at = VALUES(updated_at);
