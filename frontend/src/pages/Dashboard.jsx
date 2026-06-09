import React from 'react';
import { useAuth } from '../context/AuthContext';
import AdminDashboard from './AdminDashboard';
import StaffDashboard from './StaffDashboard';
import StudentDashboard from './StudentDashboard';
import { Loader } from 'lucide-react';

const Dashboard = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader className="w-10 h-10 animate-spin text-primary-500" />
      </div>
    );
  }

  const renderDashboard = () => {
    switch (user?.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'staff':
        return <StaffDashboard />;
      case 'student':
        return <StudentDashboard />;
      default:
        return (
          <div className="text-center p-8 bg-red-950/20 border border-red-500 rounded-xl">
            <h2 className="text-lg font-bold text-red-400">Access Error</h2>
            <p className="text-sm text-gray-400 mt-1">Unable to determine user role permissions.</p>
          </div>
        );
    }
  };

  return <>{renderDashboard()}</>;
};

export default Dashboard;
