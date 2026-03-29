import { useEffect, useMemo, useState } from 'react';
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
  Upload,
  message,
} from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { UploadRequestOption } from 'rc-upload/lib/interface';

import {
  createMeterReading,
  deleteMeterReading,
  importBusinessData,
  listBillingPeriods,
  listMeterReadings,
  listRooms,
  updateMeterReading,
  type BillingPeriodItem,
  type MeterReadingItem,
  type RoomItem,
} from '../../services/api';

interface QueryState {
  page: number;
  pageSize: number;
  billingPeriodId?: number;
  roomNo?: string;
}

export default function MeterReadingsPage() {
  const [query, setQuery] = useState<QueryState>({ page: 1, pageSize: 10 });
  const [data, setData] = useState<MeterReadingItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [periods, setPeriods] = useState<BillingPeriodItem[]>([]);
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [editing, setEditing] = useState<MeterReadingItem | null>(null);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const roomOptions = useMemo(() => rooms.map((item) => ({ label: item.room_no, value: item.id })), [rooms]);

  const load = async () => {
    setLoading(true);
    try {
      const [resp, periodsResp, roomsResp] = await Promise.all([
        listMeterReadings({
          page: query.page,
          page_size: query.pageSize,
          billing_period_id: query.billingPeriodId,
          room_no: query.roomNo,
        }),
        listBillingPeriods({ page: 1, page_size: 200 }),
        listRooms({ page: 1, page_size: 1000 }),
      ]);
      setData(resp.list);
      setTotal(resp.total);
      setPeriods(periodsResp.list);
      setRooms(roomsResp.list);
    } catch (error) {
      message.error(error instanceof Error ? error.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [query.page, query.pageSize, query.billingPeriodId, query.roomNo]);

  const handleImport = async ({ file, onSuccess, onError }: UploadRequestOption) => {
    try {
      await importBusinessData('meter_reading', file as File);
      message.success('导入任务已创建');
      onSuccess?.({}, new XMLHttpRequest());
      void load();
    } catch (error) {
      onError?.(new Error(error instanceof Error ? error.message : '导入失败'));
      message.error(error instanceof Error ? error.message : '导入失败');
    }
  };

  const columns: ColumnsType<MeterReadingItem> = [
    { title: '账期ID', dataIndex: 'billing_period_id', width: 100 },
    { title: '房间号', dataIndex: 'room_no', width: 100 },
    { title: '上期水表', dataIndex: 'previous_water_reading', width: 120 },
    { title: '本期水表', dataIndex: 'current_water_reading', width: 120 },
    { title: '用水量', dataIndex: 'water_usage', width: 100 },
    { title: '上期电表', dataIndex: 'previous_electricity_reading', width: 120 },
    { title: '本期电表', dataIndex: 'current_electricity_reading', width: 120 },
    { title: '用电量', dataIndex: 'electricity_usage', width: 100 },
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
            title="确认删除该抄表记录？"
            onConfirm={async () => {
              try {
                await deleteMeterReading(record.id);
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
            <Select
              allowClear
              placeholder="账期"
              style={{ width: 180 }}
              options={periods.map((item) => ({ label: `${item.period_name} · ${item.period_status}`, value: item.id }))}
              onChange={(value) => setQuery((prev) => ({ ...prev, page: 1, billingPeriodId: value }))}
            />
            <Input
              allowClear
              placeholder="房间号"
              style={{ width: 160 }}
              onChange={(event) => setQuery((prev) => ({ ...prev, page: 1, roomNo: event.target.value || undefined }))}
            />
          </Space>
          <div className="actions">
            <Upload accept=".xlsx" showUploadList={false} customRequest={handleImport}>
              <Button icon={<UploadOutlined />}>导入抄表</Button>
            </Upload>
            <Button
              type="primary"
              onClick={() => {
                setEditing(null);
                form.resetFields();
                setOpen(true);
              }}
            >
              新建抄表
            </Button>
          </div>
        </div>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          scroll={{ x: 1400 }}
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
        title={editing ? '编辑抄表' : '新建抄表'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={async () => {
          const values = await form.validateFields();
          try {
            if (editing) {
              await updateMeterReading(editing.id, values);
              message.success('更新成功');
            } else {
              await createMeterReading(values);
              message.success('创建成功');
            }
            setOpen(false);
            form.resetFields();
            void load();
          } catch (error) {
            message.error(error instanceof Error ? error.message : '提交失败');
          }
        }}
        width={720}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          {!editing ? (
            <>
              <Form.Item name="billing_period_id" label="账期" rules={[{ required: true }]}>
                <Select options={periods.map((item) => ({ label: item.period_name, value: item.id }))} />
              </Form.Item>
              <Form.Item name="room_id" label="房间" rules={[{ required: true }]}>
                <Select showSearch optionFilterProp="label" options={roomOptions} />
              </Form.Item>
            </>
          ) : null}
          <Form.Item name="previous_water_reading" label="上期水表" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="current_water_reading" label="本期水表" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="previous_electricity_reading" label="上期电表" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="current_electricity_reading" label="本期电表" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
