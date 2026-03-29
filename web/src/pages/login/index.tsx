import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Form, Input, Space, Typography, message } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';

import { login } from '../../services/api';
import { useAuthStore } from '../../stores/auth';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((state) => state.setSession);

  const onFinish = async (values: { account: string; password: string }) => {
    setLoading(true);
    try {
      const data = await login(values);
      setSession({
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        user: data.user,
        permissions: data.permissions,
        roles: data.roles,
      });
      message.success('登录成功');
      const nextPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/dashboard';
      navigate(nextPath, { replace: true });
    } catch (error) {
      message.error(error instanceof Error ? error.message : '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-panel">
        <Typography.Text style={{ color: 'rgba(248,250,252,0.74)', textTransform: 'uppercase', letterSpacing: '0.18em' }}>
          Single Building Operations
        </Typography.Text>
        <h1>把房间、账期、抄表和费用运营放进同一块控制台。</h1>
        <p>
          这套后台围绕单栋楼管理场景设计，支持 RBAC 权限、账期状态机、抄表录入、账单分析、日志审计和导入导出。
        </p>
        <div className="hero-grid">
          <div className="hero-card">
            <strong>账期驱动</strong>
            <div>草稿、发布、回退状态闭环，锁定费用数据。</div>
          </div>
          <div className="hero-card">
            <strong>房间视角</strong>
            <div>围绕房间号聚合住户、抄表和账单全链路。</div>
          </div>
          <div className="hero-card">
            <strong>权限精细化</strong>
            <div>基于角色和接口权限控制菜单与行为。</div>
          </div>
          <div className="hero-card">
            <strong>导入导出</strong>
            <div>支持 Excel 数据接入和任务化结果追踪。</div>
          </div>
        </div>
      </div>
      <div className="login-form-wrap">
        <Card className="login-form-card" bordered={false}>
          <Space direction="vertical" size={20} style={{ width: '100%' }}>
            <div>
              <Typography.Title level={2} style={{ marginBottom: 8 }}>
                登录后台
              </Typography.Title>
              <Typography.Text type="secondary">
                默认管理员账号：`admin` / `Admin@123456`
              </Typography.Text>
            </div>
            <Alert
              type="info"
              showIcon
              message="请先确保后端服务已启动，Vite 开发服务器会代理 /api 请求到 http://127.0.0.1:8080。"
            />
            <Form layout="vertical" onFinish={onFinish} initialValues={{ account: 'admin', password: 'Admin@123456' }}>
              <Form.Item name="account" label="账号" rules={[{ required: true, message: '请输入用户名/邮箱/手机号' }]}>
                <Input prefix={<UserOutlined />} size="large" placeholder="请输入用户名 / 邮箱 / 手机号" />
              </Form.Item>
              <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
                <Input.Password prefix={<LockOutlined />} size="large" placeholder="请输入密码" />
              </Form.Item>
              <Button type="primary" htmlType="submit" size="large" loading={loading} block>
                进入系统
              </Button>
            </Form>
          </Space>
        </Card>
      </div>
    </div>
  );
}
