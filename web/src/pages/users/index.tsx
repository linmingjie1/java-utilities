import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

import {
  assignUserRoles,
  createUser,
  deleteUser,
  listRoles,
  listUsers,
  resetUserPassword,
  toggleUserStatus,
  updateUser,
  type RoleItem,
  type UserItem,
} from '../../services/api';

interface QueryState {
  page: number;
  pageSize: number;
  keyword?: string;
  status?: number;
  roleCode?: string;
}

export default function UsersPage() {
  const [query, setQuery] = useState<QueryState>({ page: 1, pageSize: 10 });
  const [data, setData] = useState<UserItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [editing, setEditing] = useState<UserItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [activeUser, setActiveUser] = useState<UserItem | null>(null);
  const [form] = Form.useForm();
  const [createForm] = Form.useForm();
  const [roleForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [usersResp, rolesResp] = await Promise.all([
        listUsers({
          page: query.page,
          page_size: query.pageSize,
          keyword: query.keyword,
          status: query.status,
          role_code: query.roleCode,
        }),
        listRoles(),
      ]);
      setData(usersResp.list);
      setTotal(usersResp.total);
      setRoles(rolesResp);
    } catch (error) {
      message.error(error instanceof Error ? error.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [query.page, query.pageSize, query.keyword, query.status, query.roleCode]);

  const roleOptions = useMemo(
    () => roles.map((item) => ({ label: item.role_name, value: item.id, code: item.role_code })),
    [roles],
  );

  const columns: ColumnsType<UserItem> = [
    { title: '用户名', dataIndex: 'username', width: 130 },
    { title: '昵称', dataIndex: 'nickname', width: 130, render: (value) => value || '-' },
    { title: '邮箱', dataIndex: 'email', render: (value) => value || '-' },
    { title: '手机号', dataIndex: 'phone', width: 140, render: (value) => value || '-' },
    {
      title: '角色',
      dataIndex: 'role_codes',
      width: 220,
      render: (value: string[]) => (
        <Space wrap>
          {value?.length ? value.map((item) => <Tag key={item}>{item}</Tag>) : <Tag>未分配</Tag>}
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (value) => <Tag color={value === 1 ? 'green' : 'red'}>{value === 1 ? '启用' : '禁用'}</Tag>,
    },
    {
      title: '最近登录',
      dataIndex: 'last_login_at',
      width: 180,
      render: (value) => (value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-'),
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      width: 340,
      render: (_, record) => (
        <Space wrap>
          <Button
            size="small"
            onClick={() => {
              setEditing(record);
              form.setFieldsValue(record);
            }}
          >
            编辑
          </Button>
          <Button
            size="small"
            onClick={() => {
              setActiveUser(record);
              roleForm.setFieldsValue({
                role_ids: roleOptions.filter((item) => record.role_codes?.includes(item.code as string)).map((item) => item.value),
              });
              setRoleOpen(true);
            }}
          >
            分配角色
          </Button>
          <Button
            size="small"
            onClick={() => {
              setActiveUser(record);
              passwordForm.resetFields();
              setPasswordOpen(true);
            }}
          >
            重置密码
          </Button>
          <Switch
            checked={record.status === 1}
            checkedChildren="启用"
            unCheckedChildren="禁用"
            onChange={async (checked) => {
              try {
                await toggleUserStatus(record.id, checked ? 1 : 0);
                message.success('状态已更新');
                void load();
              } catch (error) {
                message.error(error instanceof Error ? error.message : '操作失败');
              }
            }}
          />
          <Popconfirm
            title="确认删除该用户？"
            onConfirm={async () => {
              try {
                await deleteUser(record.id);
                message.success('删除成功');
                void load();
              } catch (error) {
                message.error(error instanceof Error ? error.message : '删除失败');
              }
            }}
          >
            <Button size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Card className="page-card page-section" bordered={false}>
        <div className="table-toolbar">
          <Space wrap>
            <Input.Search
              allowClear
              placeholder="用户名 / 邮箱 / 手机号"
              style={{ width: 240 }}
              onSearch={(value) => setQuery((prev) => ({ ...prev, page: 1, keyword: value || undefined }))}
            />
            <Select
              allowClear
              placeholder="状态"
              style={{ width: 120 }}
              options={[
                { label: '启用', value: 1 },
                { label: '禁用', value: 0 },
              ]}
              onChange={(value) => setQuery((prev) => ({ ...prev, page: 1, status: value }))}
            />
            <Select
              allowClear
              placeholder="角色"
              style={{ width: 180 }}
              options={roles.map((item) => ({ label: item.role_name, value: item.role_code }))}
              onChange={(value) => setQuery((prev) => ({ ...prev, page: 1, roleCode: value }))}
            />
          </Space>
          <div className="actions">
            <Button
              type="primary"
              onClick={() => {
                createForm.resetFields();
                setCreateOpen(true);
              }}
            >
              新建用户
            </Button>
          </div>
        </div>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          scroll={{ x: 1380 }}
          pagination={{
            current: query.page,
            pageSize: query.pageSize,
            total,
            showSizeChanger: true,
            onChange: (page, pageSize) => setQuery((prev) => ({ ...prev, page, pageSize })),
          }}
        />
      </Card>

      <Modal
        title={editing ? '编辑用户' : '新建用户'}
        open={createOpen || Boolean(editing)}
        onCancel={() => {
          setCreateOpen(false);
          setEditing(null);
          createForm.resetFields();
          form.resetFields();
        }}
        onOk={async () => {
          const currentForm = editing ? form : createForm;
          const values = await currentForm.validateFields();
          try {
            if (editing) {
              await updateUser(editing.id, values);
              message.success('更新成功');
            } else {
              await createUser(values);
              message.success('创建成功');
            }
            setCreateOpen(false);
            setEditing(null);
            currentForm.resetFields();
            void load();
          } catch (error) {
            message.error(error instanceof Error ? error.message : '提交失败');
          }
        }}
        destroyOnHidden
      >
        {editing ? (
          <Form form={form} layout="vertical">
            <Form.Item name="nickname" label="昵称">
              <Input />
            </Form.Item>
            <Form.Item name="email" label="邮箱">
              <Input />
            </Form.Item>
            <Form.Item name="phone" label="手机号">
              <Input />
            </Form.Item>
          </Form>
        ) : (
          <Form form={createForm} layout="vertical">
            <Form.Item name="username" label="用户名" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="password" label="初始密码" rules={[{ required: true, min: 6 }]}>
              <Input.Password />
            </Form.Item>
            <Form.Item name="nickname" label="昵称">
              <Input />
            </Form.Item>
            <Form.Item name="email" label="邮箱">
              <Input />
            </Form.Item>
            <Form.Item name="phone" label="手机号">
              <Input />
            </Form.Item>
            <Form.Item name="status" label="状态" initialValue={1}>
              <Select
                options={[
                  { label: '启用', value: 1 },
                  { label: '禁用', value: 0 },
                ]}
              />
            </Form.Item>
            <Form.Item name="role_ids" label="角色">
              <Select mode="multiple" options={roleOptions} />
            </Form.Item>
          </Form>
        )}
      </Modal>

      <Modal
        title={`分配角色${activeUser ? ` · ${activeUser.username}` : ''}`}
        open={roleOpen}
        onCancel={() => setRoleOpen(false)}
        onOk={async () => {
          if (!activeUser) return;
          const values = await roleForm.validateFields();
          try {
            await assignUserRoles(activeUser.id, values.role_ids || []);
            message.success('角色已更新');
            setRoleOpen(false);
            void load();
          } catch (error) {
            message.error(error instanceof Error ? error.message : '操作失败');
          }
        }}
        destroyOnHidden
      >
        <Form form={roleForm} layout="vertical">
          <Form.Item name="role_ids" label="角色集合">
            <Select mode="multiple" options={roleOptions} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`重置密码${activeUser ? ` · ${activeUser.username}` : ''}`}
        open={passwordOpen}
        onCancel={() => setPasswordOpen(false)}
        onOk={async () => {
          if (!activeUser) return;
          const values = await passwordForm.validateFields();
          try {
            await resetUserPassword(activeUser.id, values.new_password);
            message.success('密码已重置');
            setPasswordOpen(false);
          } catch (error) {
            message.error(error instanceof Error ? error.message : '操作失败');
          }
        }}
        destroyOnHidden
      >
        <Typography.Paragraph type="secondary">
          重置后将直接覆盖原密码，请确认已通知相关用户。
        </Typography.Paragraph>
        <Form form={passwordForm} layout="vertical">
          <Form.Item name="new_password" label="新密码" rules={[{ required: true, min: 6 }]}>
            <Input.Password />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
