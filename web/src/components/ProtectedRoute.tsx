import type { ReactElement } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Result } from 'antd';

import { useAuthStore } from '../stores/auth';

interface ProtectedRouteProps {
  permission?: string;
  children: ReactElement;
}

export default function ProtectedRoute({ permission, children }: ProtectedRouteProps) {
  const location = useLocation();
  const { accessToken, permissions } = useAuthStore();

  if (!accessToken) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (permission && !permissions.includes(permission)) {
    return <Result status="403" title="403" subTitle="当前账号没有访问此页面的权限。" />;
  }

  return children;
}
