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
  Table,
  Tag,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';

import {
  assignRolePermissions,
  createRole,
  deleteRole,
  listPermissions,
  listRoles,
  updateRole,
  type PermissionItem,
  type RoleItem,
} from '../../services/api';

export default function RolesPage() {
  const [data, setData] = useState<RoleItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<RoleItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [permissionOpen, setPermissionOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<RoleItem | null>(null);
  const [form] = Form.useForm();
  const [createForm] = Form.useForm();
  const [permissionForm] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [rolesResp, permissionsResp] = await Promise.all([listRoles(), listPermissions()]);
      setData(rolesResp);
      setPermissions(permissionsResp);
    } catch (error) {
      message.error(error instanceof Error ? error.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const groupedPermissions = useMemo(() => {
    const menus = permissions.filter((item) => item.permission_type === 'menu');
    return menus.map((menu) => ({
      label: menu.permission_name,
      title: `${menu.permission_name} (${menu.permission_code})`,
      options: permissions
        .filter((item) => item.parent_id === menu.id || item.id === menu.id)
        .map((item) => ({ label: `${item.permission_name} (${item.permission_code})`, value: item.id })),
    }));
  }, [permissions]);

  const columns: ColumnsType<RoleItem> = [
    { title: '角色编码', dataIndex: 'role_code', width: 180 },
    { title: '角色名称', dataIndex: 'role_name', width: 180 },
    { title: '描述', dataIndex: 'description', render: (value) => value || '-' },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (value) => <Tag color={value === 1 ? 'green' : 'red'}>{value === 1 ? '启用' : '禁用'}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      width: 260,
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
              setActiveRole(record);
              permissionForm.resetFields();
              setPermissionOpen(true);
            }}
          >
            分配权限
          </Button>
          <Popconfirm
            title="确认删除该角色？"
            onConfirm={async () => {
              try {
                await deleteRole(record.id);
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
          <Space>
            <Input disabled value={`权限总数：${permissions.length}`} style={{ width: 150 }} />
          </Space>
          <div className="actions">
            <Button
              type="primary"
              onClick={() => {
                createForm.resetFields();
                setCreateOpen(true);
              }}
            >
              新建角色
            </Button>
          </div>
        </div>
        <Table rowKey="id" loading={loading} columns={columns} dataSource={data} pagination={false} scroll={{ x: 920 }} />
      </Card>

      <Modal
        title={editing ? '编辑角色' : '新建角色'}
        open={createOpen || Boolean(editing)}
        onCancel={() => {
          setCreateOpen(false);
          setEditing(null);
          form.resetFields();
          createForm.resetFields();
        }}
        onOk={async () => {
          const currentForm = editing ? form : createForm;
          const values = await currentForm.validateFields();
          try {
            if (editing) {
              await updateRole(editing.id, values);
              message.success('更新成功');
            } else {
              await createRole(values);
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
            <Form.Item name="role_name" label="角色名称" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="description" label="描述">
              <Input.TextArea rows={3} />
            </Form.Item>
            <Form.Item name="status" label="状态" rules={[{ required: true }]}>
              <SelectStatus />
            </Form.Item>
          </Form>
        ) : (
          <Form form={createForm} layout="vertical" initialValues={{ status: 1 }}>
            <Form.Item name="role_code" label="角色编码" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="role_name" label="角色名称" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="description" label="描述">
              <Input.TextArea rows={3} />
            </Form.Item>
            <Form.Item name="status" label="状态" rules={[{ required: true }]}>
              <SelectStatus />
            </Form.Item>
          </Form>
        )}
      </Modal>

      <Modal
        title={`分配权限${activeRole ? ` · ${activeRole.role_name}` : ''}`}
        open={permissionOpen}
        width={760}
        onCancel={() => setPermissionOpen(false)}
        onOk={async () => {
          if (!activeRole) return;
          const values = await permissionForm.validateFields();
          try {
            await assignRolePermissions(activeRole.id, values.permission_ids || []);
            message.success('权限已更新');
            setPermissionOpen(false);
          } catch (error) {
            message.error(error instanceof Error ? error.message : '操作失败');
          }
        }}
      >
        <Form form={permissionForm} layout="vertical">
          <Form.Item name="permission_ids" label="权限清单">
            <Select
              mode="multiple"
              allowClear
              style={{ width: '100%' }}
              options={groupedPermissions.map((group) => ({
                label: group.title,
                options: group.options,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

function SelectStatus() {
  return (
    <Select
      options={[
        { label: '启用', value: 1 },
        { label: '禁用', value: 0 },
      ]}
    />
  );
}
