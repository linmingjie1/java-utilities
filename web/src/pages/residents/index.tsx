import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Upload,
  message,
} from 'antd';
import { DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { UploadRequestOption } from 'rc-upload/lib/interface';
import dayjs from 'dayjs';

import {
  createResident,
  deleteResident,
  exportBusinessData,
  importBusinessData,
  listResidents,
  listRooms,
  updateResident,
  type ResidentItem,
  type RoomItem,
} from '../../services/api';

interface QueryState {
  page: number;
  pageSize: number;
  keyword?: string;
  phone?: string;
  roomNo?: string;
  residentStatus?: string;
}

export default function ResidentsPage() {
  const [query, setQuery] = useState<QueryState>({ page: 1, pageSize: 10 });
  const [data, setData] = useState<ResidentItem[]>([]);
  const [total, setTotal] = useState(0);
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<ResidentItem | null>(null);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const roomOptions = useMemo(
    () => rooms.map((item) => ({ label: `${item.room_no} · ${item.room_status === 'occupied' ? '已入住' : '空置'}`, value: item.id })),
    [rooms],
  );

  const load = async () => {
    setLoading(true);
    try {
      const [residentsResp, roomsResp] = await Promise.all([
        listResidents({
          page: query.page,
          page_size: query.pageSize,
          keyword: query.keyword,
          phone: query.phone,
          room_no: query.roomNo,
          resident_status: query.residentStatus,
        }),
        listRooms({ page: 1, page_size: 1000 }),
      ]);
      setData(residentsResp.list);
      setTotal(residentsResp.total);
      setRooms(roomsResp.list);
    } catch (error) {
      message.error(error instanceof Error ? error.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [query.page, query.pageSize, query.keyword, query.phone, query.roomNo, query.residentStatus]);

  const handleImport = async ({ file, onSuccess, onError }: UploadRequestOption) => {
    try {
      await importBusinessData('resident', file as File);
      message.success('导入任务已创建');
      onSuccess?.({}, new XMLHttpRequest());
      void load();
    } catch (error) {
      onError?.(new Error(error instanceof Error ? error.message : '导入失败'));
      message.error(error instanceof Error ? error.message : '导入失败');
    }
  };

  const columns: ColumnsType<ResidentItem> = [
    { title: '姓名', dataIndex: 'resident_name', width: 120 },
    { title: '房间号', dataIndex: 'room_no', width: 100 },
    { title: '手机号', dataIndex: 'phone', width: 140, render: (value) => value || '-' },
    { title: '证件号', dataIndex: 'id_card_no', width: 180, render: (value) => value || '-' },
    {
      title: '主住户',
      dataIndex: 'is_primary',
      width: 100,
      render: (value) => <Tag color={value === 1 ? 'green' : 'default'}>{value === 1 ? '是' : '否'}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'resident_status',
      width: 100,
      render: (value) => <Tag color={value === 'active' ? 'green' : 'orange'}>{value === 'active' ? '在住' : '离场'}</Tag>,
    },
    {
      title: '入住日期',
      dataIndex: 'check_in_date',
      width: 130,
      render: (value) => (value ? dayjs(value).format('YYYY-MM-DD') : '-'),
    },
    {
      title: '退租日期',
      dataIndex: 'check_out_date',
      width: 130,
      render: (value) => (value ? dayjs(value).format('YYYY-MM-DD') : '-'),
    },
    { title: '备注', dataIndex: 'remark', render: (value) => value || '-' },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            onClick={() => {
              setEditing(record);
              form.setFieldsValue({
                ...record,
                check_in_date: record.check_in_date ? dayjs(record.check_in_date) : undefined,
                check_out_date: record.check_out_date ? dayjs(record.check_out_date) : undefined,
                is_primary: record.is_primary === 1,
              });
              setOpen(true);
            }}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除该住户？"
            onConfirm={async () => {
              try {
                await deleteResident(record.id);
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
              placeholder="住户姓名"
              style={{ width: 220 }}
              onSearch={(value) => setQuery((prev) => ({ ...prev, page: 1, keyword: value || undefined }))}
            />
            <Input
              allowClear
              placeholder="手机号"
              style={{ width: 160 }}
              onChange={(event) => setQuery((prev) => ({ ...prev, page: 1, phone: event.target.value || undefined }))}
            />
            <Input
              allowClear
              placeholder="房间号"
              style={{ width: 140 }}
              onChange={(event) => setQuery((prev) => ({ ...prev, page: 1, roomNo: event.target.value || undefined }))}
            />
            <Select
              allowClear
              placeholder="状态"
              style={{ width: 140 }}
              options={[
                { label: '在住', value: 'active' },
                { label: '离场', value: 'inactive' },
              ]}
              onChange={(value) => setQuery((prev) => ({ ...prev, page: 1, residentStatus: value }))}
            />
          </Space>
          <div className="actions">
            <Upload accept=".xlsx" showUploadList={false} customRequest={handleImport}>
              <Button icon={<UploadOutlined />}>导入住户</Button>
            </Upload>
            <Button
              icon={<DownloadOutlined />}
              onClick={async () => {
                try {
                  const task = await exportBusinessData('resident', {
                    keyword: query.keyword,
                    phone: query.phone,
                    room_no: query.roomNo,
                    resident_status: query.residentStatus,
                  });
                  message.success(`导出任务已生成：${task.file_path}`);
                } catch (error) {
                  message.error(error instanceof Error ? error.message : '导出失败');
                }
              }}
            >
              导出住户
            </Button>
            <Button
              type="primary"
              onClick={() => {
                setEditing(null);
                form.resetFields();
                form.setFieldsValue({ is_primary: true, resident_status: 'active' });
                setOpen(true);
              }}
            >
              新建住户
            </Button>
          </div>
        </div>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          scroll={{ x: 1260 }}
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
        title={editing ? '编辑住户' : '新建住户'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={async () => {
          const values = await form.validateFields();
          const payload = {
            ...values,
            is_primary: values.is_primary ? 1 : 0,
            check_in_date: values.check_in_date ? values.check_in_date.format('YYYY-MM-DD') : '',
            check_out_date: values.check_out_date ? values.check_out_date.format('YYYY-MM-DD') : '',
          };
          try {
            if (editing) {
              await updateResident(editing.id, payload);
              message.success('更新成功');
            } else {
              await createResident(payload);
              message.success('创建成功');
            }
            setOpen(false);
            form.resetFields();
            void load();
          } catch (error) {
            message.error(error instanceof Error ? error.message : '提交失败');
          }
        }}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item name="room_id" label="房间" rules={[{ required: true }]}>
            <Select showSearch optionFilterProp="label" options={roomOptions} />
          </Form.Item>
          <Form.Item name="resident_name" label="姓名" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="手机号">
            <Input />
          </Form.Item>
          <Form.Item name="id_card_no" label="证件号">
            <Input />
          </Form.Item>
          <Form.Item name="user_id" label="绑定用户 ID">
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Form.Item name="check_in_date" label="入住日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="check_out_date" label="退租日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="resident_status" label="状态" rules={[{ required: true }]}>
            <Select
              options={[
                { label: '在住', value: 'active' },
                { label: '离场', value: 'inactive' },
              ]}
            />
          </Form.Item>
          <Form.Item name="is_primary" label="主住户" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
