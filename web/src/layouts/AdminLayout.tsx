import { useMemo, useState } from 'react';
import { Dropdown, Layout, Menu, Space, theme, Typography } from 'antd';
import { LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined, UserOutlined } from '@ant-design/icons';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { routeMetas } from '../router/config';
import { logout } from '../services/api';
import { useAuthStore } from '../stores/auth';

const { Header, Sider, Content } = Layout;

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const { permissions, clearSession, user } = useAuthStore();

  const availableRoutes = useMemo(
    () => routeMetas.filter((item) => !item.permission || permissions.includes(item.permission)),
    [permissions],
  );

  const activeRoute = availableRoutes.find((item) => location.pathname.startsWith(item.path)) || availableRoutes[0];

  const menuItems = availableRoutes.map((item) => ({
    key: item.path,
    icon: item.icon,
    label: <Link to={item.path}>{item.label}</Link>,
  }));

  const onLogout = async () => {
    try {
      await logout();
    } catch {
      // ignore
    } finally {
      clearSession();
      navigate('/login', { replace: true });
    }
  };

  return (
    <Layout className="admin-layout" style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} width={246}>
        <div className="brand-block">
          <strong>{collapsed ? '楼管' : '楼宇后台管理'}</strong>
          {!collapsed ? <span>Building Admin Console</span> : null}
        </div>
        <Menu theme="dark" mode="inline" selectedKeys={[activeRoute?.path ?? '/dashboard']} items={menuItems} />
      </Sider>
      <Layout>
        <Header>
          <div className="header-panel">
            <Space size={16}>
              <Typography.Link
                onClick={() => setCollapsed((value) => !value)}
                style={{ fontSize: 18, color: token.colorTextHeading }}
              >
                {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              </Typography.Link>
              <div className="header-title">
                <strong>{activeRoute?.label ?? '楼宇后台管理'}</strong>
                <span>{activeRoute?.description ?? '聚合账期、房间、住户与费用运营能力'}</span>
              </div>
            </Space>
            <Dropdown
              menu={{
                items: [
                  {
                    key: 'logout',
                    icon: <LogoutOutlined />,
                    label: '退出登录',
                    onClick: onLogout,
                  },
                ],
              }}
            >
              <Space style={{ cursor: 'pointer' }}>
                <UserOutlined />
                <span>{user?.nickname || user?.username}</span>
              </Space>
            </Dropdown>
          </div>
        </Header>
        <Content>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
