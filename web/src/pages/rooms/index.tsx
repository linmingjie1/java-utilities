import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Upload,
  message,
} from 'antd';
import { DownloadOutlined, ImportOutlined, UploadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { UploadRequestOption } from 'rc-upload/lib/interface';

import { createRoom, deleteRoom, exportBusinessData, importBusinessData, listRooms, updateRoom, type RoomItem } from '../../services/api';

interface QueryState {
  page: number;
  pageSize: number;
  keyword?: string;
  floorNo?: number;
  roomStatus?: string;
}

export default function RoomsPage() {
  const [query, setQuery] = useState<QueryState>({ page: 1, pageSize: 10 });
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<RoomItem[]>([]);
  const [total, setTotal] = useState(0);
  const [editing, setEditing] = useState<RoomItem | null>(null);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const resp = await listRooms({
        page: query.page,
        page_size: query.pageSize,
        keyword: query.keyword,
        floor_no: query.floorNo,
        room_status: query.roomStatus,
      });
      setData(resp.list);
      setTotal(resp.total);
    } catch (error) {
      message.error(error instanceof Error ? error.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [query.page, query.pageSize, query.keyword, query.floorNo, query.roomStatus]);

  const handleImport = async ({ file, onSuccess, onError }: UploadRequestOption) => {
    try {
      await importBusinessData('room', file as File);
      message.success('导入任务已创建');
      onSuccess?.({}, new XMLHttpRequest());
      void load();
    } catch (error) {
      onError?.(new Error(error instanceof Error ? error.message : '导入失败'));
      message.error(error instanceof Error ? error.message : '导入失败');
    }
  };

  const columns: ColumnsType<RoomItem> = [
    { title: '房间号', dataIndex: 'room_no', width: 120 },
    { title: '楼层', dataIndex: 'floor_no', width: 100 },
    { title: '面积', dataIndex: 'area', width: 120, render: (value) => value || '-' },
    {
      title: '状态',
      dataIndex: 'room_status',
      width: 120,
      render: (value) => <Tag color={value === 'occupied' ? 'green' : 'orange'}>{value === 'occupied' ? '已入住' : '空置'}</Tag>,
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
              form.setFieldsValue(record);
              setOpen(true);
            }}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除该房间？"
            onConfirm={async () => {
              try {
                await deleteRoom(record.id);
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
              placeholder="房间号"
              style={{ width: 220 }}
              onSearch={(value) => setQuery((prev) => ({ ...prev, page: 1, keyword: value || undefined }))}
            />
            <InputNumber
              placeholder="楼层"
              style={{ width: 120 }}
              onChange={(value) =>
                setQuery((prev) => ({
                  ...prev,
                  page: 1,
                  floorNo: typeof value === 'number' ? value : undefined,
                }))
              }
            />
            <Select
              allowClear
              placeholder="状态"
              style={{ width: 140 }}
              options={[
                { label: '已入住', value: 'occupied' },
                { label: '空置', value: 'vacant' },
              ]}
              onChange={(value) => setQuery((prev) => ({ ...prev, page: 1, roomStatus: value }))}
            />
          </Space>
          <div className="actions">
            <Upload accept=".xlsx" showUploadList={false} customRequest={handleImport}>
              <Button icon={<UploadOutlined />}>导入房间</Button>
            </Upload>
            <Button
              icon={<DownloadOutlined />}
              onClick={async () => {
                try {
                  const task = await exportBusinessData('room', {
                    keyword: query.keyword,
                    floor_no: query.floorNo,
                    room_status: query.roomStatus,
                  });
                  message.success(`导出任务已生成：${task.file_path}`);
                } catch (error) {
                  message.error(error instanceof Error ? error.message : '导出失败');
                }
              }}
            >
              导出房间
            </Button>
            <Button
              type="primary"
              icon={<ImportOutlined />}
              onClick={() => {
                setEditing(null);
                form.resetFields();
                setOpen(true);
              }}
            >
              新建房间
            </Button>
          </div>
        </div>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          scroll={{ x: 900 }}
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
        title={editing ? '编辑房间' : '新建房间'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={async () => {
          const values = await form.validateFields();
          try {
            if (editing) {
              await updateRoom(editing.id, values);
              message.success('更新成功');
            } else {
              await createRoom(values);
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
        <Form form={form} layout="vertical" initialValues={{ room_status: 'vacant' }}>
          {!editing ? (
            <Form.Item name="room_no" label="房间号" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          ) : null}
          <Form.Item name="floor_no" label="楼层" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="area" label="面积">
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="room_status" label="状态" rules={[{ required: true }]}>
            <Select
              options={[
                { label: '已入住', value: 'occupied' },
                { label: '空置', value: 'vacant' },
              ]}
            />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
