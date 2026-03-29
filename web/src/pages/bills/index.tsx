import { useEffect, useMemo, useState } from 'react';
import { Card, Col, Empty, Row, Select, Space, Statistic, Table, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Column } from '@ant-design/plots';

import {
  fetchBillCompare,
  fetchBillSummary,
  listBillingPeriods,
  listBills,
  type BillCompareItem,
  type BillCompareResponse,
  type BillItem,
  type BillSummary,
  type BillingPeriodItem,
} from '../../services/api';

interface QueryState {
  page: number;
  pageSize: number;
  billingPeriodId?: number;
  roomNo?: string;
}

export default function BillsPage() {
  const [query, setQuery] = useState<QueryState>({ page: 1, pageSize: 10 });
  const [periods, setPeriods] = useState<BillingPeriodItem[]>([]);
  const [data, setData] = useState<BillItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<BillSummary | null>(null);
  const [comparePeriodIds, setComparePeriodIds] = useState<[number | undefined, number | undefined]>([undefined, undefined]);
  const [compareData, setCompareData] = useState<BillCompareResponse | null>(null);

  const periodOptions = useMemo(
    () => periods.map((item) => ({ label: `${item.period_name} · ${item.period_status}`, value: item.id })),
    [periods],
  );

  const load = async () => {
    setLoading(true);
    try {
      const [billsResp, periodsResp] = await Promise.all([
        listBills({
          page: query.page,
          page_size: query.pageSize,
          billing_period_id: query.billingPeriodId,
          room_no: query.roomNo,
        }),
        listBillingPeriods({ page: 1, page_size: 200 }),
      ]);
      setData(billsResp.list);
      setTotal(billsResp.total);
      setPeriods(periodsResp.list);
      if (query.billingPeriodId) {
        const summaryResp = await fetchBillSummary(query.billingPeriodId);
        setSummary(summaryResp);
      } else {
        setSummary(null);
      }
    } catch (error) {
      message.error(error instanceof Error ? error.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [query.page, query.pageSize, query.billingPeriodId, query.roomNo]);

  useEffect(() => {
    const [previousPeriodId, currentPeriodId] = comparePeriodIds;
    if (!previousPeriodId || !currentPeriodId) {
      setCompareData(null);
      return;
    }
    fetchBillCompare(previousPeriodId, currentPeriodId)
      .then(setCompareData)
      .catch((error) => message.error(error instanceof Error ? error.message : '对比失败'));
  }, [comparePeriodIds]);

  const columns: ColumnsType<BillItem> = [
    { title: '房间号', dataIndex: 'room_no', width: 120 },
    { title: '账期ID', dataIndex: 'billing_period_id', width: 100 },
    { title: '水费', dataIndex: 'water_amount', width: 120 },
    { title: '电费', dataIndex: 'electricity_amount', width: 120 },
    { title: '总金额', dataIndex: 'total_amount', width: 120 },
    { title: '状态', dataIndex: 'bill_status', width: 120 },
    { title: '生成时间', dataIndex: 'generated_at', width: 180 },
  ];

  const compareColumns: ColumnsType<BillCompareItem> = [
    { title: '房间号', dataIndex: 'room_no', width: 100 },
    { title: '当前总费用', dataIndex: 'current_total_amount', width: 120 },
    { title: '上期总费用', dataIndex: 'previous_total_amount', width: 120 },
    { title: '费用变化', dataIndex: 'total_amount_change', width: 120 },
    { title: '水费变化', dataIndex: 'water_amount_change', width: 120 },
    { title: '电费变化', dataIndex: 'electricity_amount_change', width: 120 },
  ];

  return (
    <div className="page-section">
      <Card className="page-card" bordered={false}>
        <Space wrap size={12}>
          <Select
            allowClear
            placeholder="选择账期"
            style={{ width: 220 }}
            options={periodOptions}
            onChange={(value) => setQuery((prev) => ({ ...prev, page: 1, billingPeriodId: value }))}
          />
          <Typography.Text type="secondary">选择账期后将自动展示汇总统计。</Typography.Text>
        </Space>

        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card className="page-card metric-card" bordered={false}>
              <Statistic title="账单房间数" value={summary?.room_count ?? 0} suffix="间" />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="page-card metric-card" bordered={false}>
              <Statistic title="水费汇总" value={summary?.water_amount_total ?? 0} prefix="¥" precision={2} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="page-card metric-card" bordered={false}>
              <Statistic title="电费汇总" value={summary?.electricity_amount_total ?? 0} prefix="¥" precision={2} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="page-card metric-card" bordered={false}>
              <Statistic title="总费用" value={summary?.total_amount ?? 0} prefix="¥" precision={2} />
            </Card>
          </Col>
        </Row>
      </Card>

      <Card className="page-card page-section" bordered={false}>
        <Typography.Title level={4}>账单明细</Typography.Title>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          pagination={{
            current: query.page,
            pageSize: query.pageSize,
            total,
            showSizeChanger: true,
            onChange: (page, pageSize) => setQuery((prev) => ({ ...prev, page, pageSize })),
          }}
          scroll={{ x: 860 }}
        />
      </Card>

      <div className="responsive-grid page-section">
        <Card className="page-card span-4" bordered={false}>
          <Typography.Title level={4}>两期对比</Typography.Title>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Select
              placeholder="上期账期"
              options={periodOptions}
              onChange={(value) => setComparePeriodIds((prev) => [value, prev[1]])}
            />
            <Select
              placeholder="当前账期"
              options={periodOptions}
              onChange={(value) => setComparePeriodIds((prev) => [prev[0], value])}
            />
            <Card size="small">
              <Statistic title="总费用变化" value={compareData?.total_amount_diff ?? 0} prefix="¥" precision={2} />
            </Card>
          </Space>
        </Card>
        <Card className="page-card span-8" bordered={false}>
          <Typography.Title level={4}>房间费用变化</Typography.Title>
          {compareData?.items?.length ? (
            <Column
              data={compareData.items.map((item) => ({ room: item.room_no, value: item.total_amount_change }))}
              xField="room"
              yField="value"
              color={(datum: { value: number }) => (datum.value >= 0 ? '#0f766e' : '#dc2626')}
              height={320}
            />
          ) : (
            <Empty description="请选择两个账期进行对比" />
          )}
        </Card>
      </div>

      <Card className="page-card page-section" bordered={false}>
        <Typography.Title level={4}>对比明细</Typography.Title>
        <Table rowKey="room_id" columns={compareColumns} dataSource={compareData?.items ?? []} scroll={{ x: 840 }} />
      </Card>
    </div>
  );
}
