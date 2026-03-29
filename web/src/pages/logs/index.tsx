import { useEffect, useState } from 'react';
import { Card, Table, Tabs, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

import {
  listLoginLogs,
  listOperationLogs,
  listTasks,
  type LoginLogItem,
  type OperationLogItem,
  type TaskItem,
} from '../../services/api';
import { useAuthStore } from '../../stores/auth';

export default function LogsPage() {
  const permissions = useAuthStore((state) => state.permissions);
  const [loginData, setLoginData] = useState<LoginLogItem[]>([]);
  const [operationData, setOperationData] = useState<OperationLogItem[]>([]);
  const [taskData, setTaskData] = useState<TaskItem[]>([]);

  useEffect(() => {
    Promise.all([
      listLoginLogs({ page: 1, page_size: 100 }),
      listOperationLogs({ page: 1, page_size: 100 }),
      permissions.includes('import-export:task-list') ? listTasks({ page: 1, page_size: 100 }) : Promise.resolve(null),
    ])
      .then(([loginResp, operationResp, taskResp]) => {
        setLoginData(loginResp.list);
        setOperationData(operationResp.list);
        setTaskData(taskResp?.list ?? []);
      })
      .catch((error) => message.error(error instanceof Error ? error.message : '加载失败'));
  }, [permissions]);

  const loginColumns: ColumnsType<LoginLogItem> = [
    { title: '账号', dataIndex: 'login_account', width: 180 },
    {
      title: '结果',
      dataIndex: 'login_result',
      width: 100,
      render: (value) => <Tag color={value === 1 ? 'green' : 'red'}>{value === 1 ? '成功' : '失败'}</Tag>,
    },
    { title: 'IP', dataIndex: 'ip', width: 140, render: (value) => value || '-' },
    { title: '设备信息', dataIndex: 'user_agent', render: (value) => value || '-' },
    { title: '失败原因', dataIndex: 'fail_reason', render: (value) => value || '-' },
    { title: '时间', dataIndex: 'login_at', width: 180, render: (value) => dayjs(value).format('YYYY-MM-DD HH:mm:ss') },
  ];

  const operationColumns: ColumnsType<OperationLogItem> = [
    { title: '用户', dataIndex: 'username', width: 140, render: (value) => value || '-' },
    { title: '模块', dataIndex: 'module_name', width: 140 },
    { title: '方法', dataIndex: 'request_method', width: 100 },
    { title: '路径', dataIndex: 'request_path', width: 220 },
    {
      title: '结果',
      dataIndex: 'operation_result',
      width: 100,
      render: (value) => <Tag color={value === 1 ? 'green' : 'red'}>{value === 1 ? '成功' : '失败'}</Tag>,
    },
    { title: '响应码', dataIndex: 'response_code', width: 100 },
    { title: '时间', dataIndex: 'operation_at', width: 180, render: (value) => dayjs(value).format('YYYY-MM-DD HH:mm:ss') },
  ];

  const taskColumns: ColumnsType<TaskItem> = [
    { title: '任务类型', dataIndex: 'task_type', width: 100 },
    { title: '业务类型', dataIndex: 'business_type', width: 120 },
    { title: '文件名', dataIndex: 'file_name', width: 180 },
    {
      title: '状态',
      dataIndex: 'task_status',
      width: 100,
      render: (value) => (
        <Tag color={value === 'success' ? 'green' : value === 'failed' ? 'red' : 'gold'}>{value}</Tag>
      ),
    },
    { title: '总数', dataIndex: 'total_count', width: 80 },
    { title: '成功', dataIndex: 'success_count', width: 80 },
    { title: '失败', dataIndex: 'fail_count', width: 80 },
    { title: '文件路径', dataIndex: 'file_path', render: (value) => value || '-' },
    { title: '错误报告', dataIndex: 'error_report_path', render: (value) => value || '-' },
  ];

  return (
    <Card className="page-card page-section" bordered={false}>
      <Typography.Title level={4}>日志与任务追踪</Typography.Title>
      <Tabs
        items={[
          {
            key: 'login',
            label: '登录日志',
            children: <Table rowKey="id" columns={loginColumns} dataSource={loginData} scroll={{ x: 1000 }} />,
          },
          {
            key: 'operation',
            label: '操作日志',
            children: <Table rowKey="id" columns={operationColumns} dataSource={operationData} scroll={{ x: 1100 }} />,
          },
          ...(permissions.includes('import-export:task-list')
            ? [
                {
                  key: 'task',
                  label: '导入导出任务',
                  children: <Table rowKey="id" columns={taskColumns} dataSource={taskData} scroll={{ x: 1200 }} />,
                },
              ]
            : []),
        ]}
      />
    </Card>
  );
}
