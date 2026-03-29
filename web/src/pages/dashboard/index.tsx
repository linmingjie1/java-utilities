import { useEffect, useState } from 'react';
import { Card, Col, Empty, Row, Skeleton, Statistic, Typography } from 'antd';
import { Column, Line } from '@ant-design/plots';

import {
  type DashboardStats,
  type DashboardTopRoomItem,
  type DashboardTrendItem,
  fetchDashboardStats,
  fetchDashboardTopRooms,
  fetchDashboardTrends,
} from '../../services/api';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trends, setTrends] = useState<DashboardTrendItem[]>([]);
  const [topRooms, setTopRooms] = useState<DashboardTopRoomItem[]>([]);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const [statsResp, trendsResp, topRoomsResp] = await Promise.all([
          fetchDashboardStats(),
          fetchDashboardTrends(),
          fetchDashboardTopRooms(),
        ]);
        setStats(statsResp);
        setTrends(trendsResp ?? []);
        setTopRooms(topRoomsResp ?? []);
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, []);

  return (
    <div className="page-section">
      <Row gutter={[16, 16]}>
        {[
          { title: '房间总数', value: stats?.room_total ?? 0, suffix: '间' },
          { title: '已入住', value: stats?.occupied_room_total ?? 0, suffix: '间' },
          { title: '住户总数', value: stats?.resident_total ?? 0, suffix: '人' },
          { title: '当期账单数', value: stats?.current_bill_count ?? 0, suffix: '笔' },
          { title: '当期水费', value: stats?.current_water_amount ?? 0, precision: 2, prefix: '¥' },
          { title: '当期电费', value: stats?.current_electricity_amount ?? 0, precision: 2, prefix: '¥' },
          { title: '当期总费用', value: stats?.current_total_amount ?? 0, precision: 2, prefix: '¥' },
          { title: '空置房间', value: stats?.vacant_room_total ?? 0, suffix: '间' },
        ].map((item) => (
          <Col xs={24} sm={12} lg={6} key={item.title}>
            <Card className="page-card metric-card" bordered={false} loading={loading}>
              <Statistic {...item} />
            </Card>
          </Col>
        ))}
      </Row>

      <div className="responsive-grid" style={{ marginTop: 16 }}>
        <Card className="page-card span-8" bordered={false}>
          <Typography.Title level={4}>账期费用趋势</Typography.Title>
          {loading ? (
            <Skeleton active paragraph={{ rows: 8 }} />
          ) : trends.length ? (
            <Line
              data={trends.map((item) => ({ period: item.period_name, total: item.total_amount }))}
              xField="period"
              yField="total"
              point={{ size: 4, shape: 'diamond' }}
              smooth
              color="#0f766e"
              height={320}
            />
          ) : (
            <Empty description="暂无趋势数据" />
          )}
        </Card>
        <Card className="page-card span-4" bordered={false}>
          <Typography.Title level={4}>高费用房间排行</Typography.Title>
          {loading ? (
            <Skeleton active paragraph={{ rows: 8 }} />
          ) : topRooms.length ? (
            <Column
              data={topRooms.map((item) => ({ room: item.room_no, total: item.total_amount }))}
              xField="room"
              yField="total"
              color="#f59e0b"
              height={320}
            />
          ) : (
            <Empty description="暂无排行数据" />
          )}
        </Card>
      </div>
    </div>
  );
}
