import { useEffect, useState } from 'react';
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
  Table,
  Tag,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

import {
  createBillingPeriod,
  deleteBillingPeriod,
  listBillingPeriods,
  publishBillingPeriod,
  revertBillingPeriod,
  updateBillingPeriod,
  type BillingPeriodItem,
} from '../../services/api';

interface QueryState {
  page: number;
  pageSize: number;
  periodName?: string;
  periodStatus?: string;
}

export default function BillingPeriodsPage() {
  const [query, setQuery] = useState<QueryState>({ page: 1, pageSize: 10 });
  const [data, setData] = useState<BillingPeriodItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<BillingPeriodItem | null>(null);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const resp = await listBillingPeriods({
        page: query.page,
        page_size: query.pageSize,
        period_name: query.periodName,
        period_status: query.periodStatus,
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
  }, [query.page, query.pageSize, query.periodName, query.periodStatus]);

  const columns: ColumnsType<BillingPeriodItem> = [
    { title: '账期', dataIndex: 'period_name', width: 120 },
    {
      title: '起止日期',
      width: 240,
      render: (_, record) => `${dayjs(record.start_date).format('YYYY-MM-DD')} ~ ${dayjs(record.end_date).format('YYYY-MM-DD')}`,
    },
    { title: '水价', dataIndex: 'water_unit_price', width: 120 },
    { title: '电价', dataIndex: 'electricity_unit_price', width: 120 },
    {
      title: '状态',
      dataIndex: 'period_status',
      width: 100,
      render: (value) => <Tag color={value === 'published' ? 'green' : 'gold'}>{value === 'published' ? '已发布' : '草稿'}</Tag>,
    },
    { title: '备注', dataIndex: 'remark', render: (value) => value || '-' },
    {
      title: '操作',
      key: 'action',
      width: 340,
      render: (_, record) => (
        <Space wrap>
          <Button
            size="small"
            disabled={record.period_status !== 'draft'}
            onClick={() => {
              setEditing(record);
              form.setFieldsValue({
                ...record,
                start_date: dayjs(record.start_date),
                end_date: dayjs(record.end_date),
              });
              setOpen(true);
            }}
          >
            编辑
          </Button>
          <Button
            size="small"
            type="primary"
            ghost
            disabled={record.period_status !== 'draft'}
            onClick={async () => {
              try {
                await publishBillingPeriod(record.id);
                message.success('账期已发布');
                void load();
              } catch (error) {
                message.error(error instanceof Error ? error.message : '发布失败');
              }
            }}
          >
            发布
          </Button>
          <Button
            size="small"
            disabled={record.period_status !== 'published'}
            onClick={async () => {
              try {
                await revertBillingPeriod(record.id);
                message.success('账期已回退');
                void load();
              } catch (error) {
                message.error(error instanceof Error ? error.message : '回退失败');
              }
            }}
          >
            回退
          </Button>
          <Popconfirm
            title="仅草稿账期允许删除，是否继续？"
            onConfirm={async () => {
              try {
                await deleteBillingPeriod(record.id);
                message.success('删除成功');
                void load();
              } catch (error) {
                message.error(error instanceof Error ? error.message : '删除失败');
              }
            }}
          >
            <Button size="small" danger disabled={record.period_status !== 'draft'}>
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
              placeholder="账期名称"
              style={{ width: 220 }}
              onSearch={(value) => setQuery((prev) => ({ ...prev, page: 1, periodName: value || undefined }))}
            />
            <Select
              allowClear
              placeholder="状态"
              style={{ width: 140 }}
              options={[
                { label: '草稿', value: 'draft' },
                { label: '已发布', value: 'published' },
              ]}
              onChange={(value) => setQuery((prev) => ({ ...prev, page: 1, periodStatus: value }))}
            />
          </Space>
          <div className="actions">
            <Button
              type="primary"
              onClick={() => {
                setEditing(null);
                form.resetFields();
                setOpen(true);
              }}
            >
              新建账期
            </Button>
          </div>
        </div>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          scroll={{ x: 1180 }}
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
        title={editing ? '编辑账期' : '新建账期'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={async () => {
          const values = await form.validateFields();
          const payload = {
            ...values,
            start_date: values.start_date.format('YYYY-MM-DD'),
            end_date: values.end_date.format('YYYY-MM-DD'),
          };
          try {
            if (editing) {
              await updateBillingPeriod(editing.id, payload);
              message.success('更新成功');
            } else {
              await createBillingPeriod(payload);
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
          {!editing ? (
            <Form.Item name="period_name" label="账期名称" rules={[{ required: true }]}>
              <Input placeholder="例如 2026-03" />
            </Form.Item>
          ) : null}
          <Form.Item name="start_date" label="开始日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="end_date" label="结束日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="water_unit_price" label="水价" rules={[{ required: true }]}>
            <InputNumber min={0} precision={4} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="electricity_unit_price" label="电价" rules={[{ required: true }]}>
            <InputNumber min={0} precision={4} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
