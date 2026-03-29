import type { ReactNode } from 'react';
import {
  ApartmentOutlined,
  BarChartOutlined,
  CreditCardOutlined,
  FileSearchOutlined,
  HomeOutlined,
  SettingOutlined,
  TeamOutlined,
  ThunderboltOutlined,
  UserSwitchOutlined,
} from '@ant-design/icons';

export interface AppRouteMeta {
  key: string;
  path: string;
  label: string;
  permission?: string;
  icon: ReactNode;
  description: string;
}

export const routeMetas: AppRouteMeta[] = [
  {
    key: 'dashboard',
    path: '/dashboard',
    label: '仪表盘',
    permission: 'dashboard',
    icon: <BarChartOutlined />,
    description: '运营总览与费用趋势',
  },
  {
    key: 'users',
    path: '/users',
    label: '用户管理',
    permission: 'user',
    icon: <UserSwitchOutlined />,
    description: '账号与角色分配',
  },
  {
    key: 'roles',
    path: '/roles',
    label: '角色权限',
    permission: 'role',
    icon: <TeamOutlined />,
    description: 'RBAC 权限编排',
  },
  {
    key: 'rooms',
    path: '/rooms',
    label: '房间管理',
    permission: 'room',
    icon: <HomeOutlined />,
    description: '房间基础信息维护',
  },
  {
    key: 'residents',
    path: '/residents',
    label: '住户管理',
    permission: 'resident',
    icon: <ApartmentOutlined />,
    description: '住户档案和绑定关系',
  },
  {
    key: 'billing-periods',
    path: '/billing-periods',
    label: '账期管理',
    permission: 'billing-period',
    icon: <FileSearchOutlined />,
    description: '账期状态与价格规则',
  },
  {
    key: 'meter-readings',
    path: '/meter-readings',
    label: '抄表管理',
    permission: 'meter-reading',
    icon: <ThunderboltOutlined />,
    description: '抄表录入与核验',
  },
  {
    key: 'bills',
    path: '/bills',
    label: '账单管理',
    permission: 'bill',
    icon: <CreditCardOutlined />,
    description: '账单明细、汇总和对比',
  },
  {
    key: 'logs',
    path: '/logs',
    label: '日志与任务',
    permission: 'log',
    icon: <FileSearchOutlined />,
    description: '审计日志与导入导出任务',
  },
  {
    key: 'system-config',
    path: '/system-config',
    label: '系统配置',
    permission: 'system-config',
    icon: <SettingOutlined />,
    description: '全局参数与注册开关',
  },
];
