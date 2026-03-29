import { Suspense, lazy, type ReactElement } from 'react';
import { Navigate, createBrowserRouter } from 'react-router-dom';
import { Spin } from 'antd';

import ProtectedRoute from '../components/ProtectedRoute';

const AdminLayout = lazy(() => import('../layouts/AdminLayout'));
const LoginPage = lazy(() => import('../pages/login'));
const DashboardPage = lazy(() => import('../pages/dashboard'));
const UsersPage = lazy(() => import('../pages/users'));
const RolesPage = lazy(() => import('../pages/roles'));
const RoomsPage = lazy(() => import('../pages/rooms'));
const ResidentsPage = lazy(() => import('../pages/residents'));
const BillingPeriodsPage = lazy(() => import('../pages/billing-periods'));
const MeterReadingsPage = lazy(() => import('../pages/meter-readings'));
const BillsPage = lazy(() => import('../pages/bills'));
const LogsPage = lazy(() => import('../pages/logs'));
const SystemConfigPage = lazy(() => import('../pages/system-config'));

function withSuspense(element: ReactElement) {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: '50vh', display: 'grid', placeItems: 'center' }}>
          <Spin size="large" />
        </div>
      }
    >
      {element}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: withSuspense(<LoginPage />),
  },
  {
    path: '/',
    element: withSuspense(
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>,
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: withSuspense(
          <ProtectedRoute permission="dashboard">
            <DashboardPage />
          </ProtectedRoute>,
        ),
      },
      {
        path: 'users',
        element: withSuspense(
          <ProtectedRoute permission="user">
            <UsersPage />
          </ProtectedRoute>,
        ),
      },
      {
        path: 'roles',
        element: withSuspense(
          <ProtectedRoute permission="role">
            <RolesPage />
          </ProtectedRoute>,
        ),
      },
      {
        path: 'rooms',
        element: withSuspense(
          <ProtectedRoute permission="room">
            <RoomsPage />
          </ProtectedRoute>,
        ),
      },
      {
        path: 'residents',
        element: withSuspense(
          <ProtectedRoute permission="resident">
            <ResidentsPage />
          </ProtectedRoute>,
        ),
      },
      {
        path: 'billing-periods',
        element: withSuspense(
          <ProtectedRoute permission="billing-period">
            <BillingPeriodsPage />
          </ProtectedRoute>,
        ),
      },
      {
        path: 'meter-readings',
        element: withSuspense(
          <ProtectedRoute permission="meter-reading">
            <MeterReadingsPage />
          </ProtectedRoute>,
        ),
      },
      {
        path: 'bills',
        element: withSuspense(
          <ProtectedRoute permission="bill">
            <BillsPage />
          </ProtectedRoute>,
        ),
      },
      {
        path: 'logs',
        element: withSuspense(
          <ProtectedRoute permission="log">
            <LogsPage />
          </ProtectedRoute>,
        ),
      },
      {
        path: 'system-config',
        element: withSuspense(
          <ProtectedRoute permission="system-config">
            <SystemConfigPage />
          </ProtectedRoute>,
        ),
      },
    ],
  },
]);
