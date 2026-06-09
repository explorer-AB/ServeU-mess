import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Staff from './pages/Staff';
import Menu from './pages/Menu';
import MenuView from './pages/MenuView';
import Attendance from './pages/Attendance';
import AttendanceHistory from './pages/AttendanceHistory';
import AttendanceReport from './pages/AttendanceReport';
import Inventory from './pages/Inventory';
import Billing from './pages/Billing';
import Bills from './pages/Bills';
import LeaveRequests from './pages/LeaveRequests';
import Complaints from './pages/Complaints';
import FoodRating from './pages/FoodRating';
import AIDashboard from './pages/AIDashboard';
import Notifications from './pages/Notifications';

// Auth Guard component
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-darkBg">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Role-Based Guard component
const RoleRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-darkBg">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Auth Route */}
      <Route path="/login" element={<Login />} />

      {/* Protected Layout Routes */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        {/* Default Dashboard landing */}
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />

        {/* Student-Only Routes */}
        <Route
          path="attendance-history"
          element={
            <RoleRoute allowedRoles={['student']}>
              <AttendanceHistory />
            </RoleRoute>
          }
        />
        <Route
          path="menu-view"
          element={
            <RoleRoute allowedRoles={['student']}>
              <MenuView />
            </RoleRoute>
          }
        />
        <Route
          path="bills"
          element={
            <RoleRoute allowedRoles={['student']}>
              <Bills />
            </RoleRoute>
          }
        />
        <Route
          path="food-rating"
          element={
            <RoleRoute allowedRoles={['student']}>
              <FoodRating />
            </RoleRoute>
          }
        />

        {/* Staff-Only Routes */}
        <Route
          path="attendance"
          element={
            <RoleRoute allowedRoles={['staff', 'admin']}>
              <Attendance />
            </RoleRoute>
          }
        />

        {/* Admin-Only Routes */}
        <Route
          path="students"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <Students />
            </RoleRoute>
          }
        />
        <Route
          path="staff"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <Staff />
            </RoleRoute>
          }
        />
        <Route
          path="menu"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <Menu />
            </RoleRoute>
          }
        />
        <Route
          path="attendance-report"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <AttendanceReport />
            </RoleRoute>
          }
        />
        <Route
          path="billing"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <Billing />
            </RoleRoute>
          }
        />
        <Route
          path="ai-dashboard"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <AIDashboard />
            </RoleRoute>
          }
        />

        {/* Shared Routes (RBAC handled inside pages) */}
        <Route path="inventory" element={<Inventory />} />
        <Route path="leave-requests" element={<LeaveRequests />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="notifications" element={<Notifications />} />

        {/* Fallback to Dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
