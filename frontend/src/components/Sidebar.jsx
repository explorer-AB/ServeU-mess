import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Utensils,
  CalendarDays,
  Receipt,
  Package,
  AlertTriangle,
  LogOut,
  BrainCircuit,
  ClipboardList,
  Bell,
  Star,
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const role = user?.role;

  const getLinks = () => {
    switch (role) {
      case 'admin':
        return [
          { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/students', label: 'Students', icon: Users },
          { to: '/staff', label: 'Staff members', icon: Users },
          { to: '/menu', label: 'Menu Planner', icon: Utensils },
          { to: '/attendance-report', label: 'Attendance Reports', icon: ClipboardList },
          { to: '/billing', label: 'Billing & Payments', icon: Receipt },
          { to: '/inventory', label: 'Inventory Manager', icon: Package },
          { to: '/complaints', label: 'Complaints', icon: AlertTriangle },
          { to: '/ai-dashboard', label: 'AI Prediction Hub', icon: BrainCircuit },
          { to: '/notifications', label: 'Announcements', icon: Bell },
        ];
      case 'staff':
        return [
          { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/attendance', label: 'Mark Attendance', icon: ClipboardList },
          { to: '/inventory', label: 'Inventory Stock', icon: Package },
          { to: '/complaints', label: 'View Complaints', icon: AlertTriangle },
        ];
      case 'student':
        return [
          { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/attendance-history', label: 'Attendance Logs', icon: CalendarDays },
          { to: '/menu-view', label: 'Weekly Menu', icon: Utensils },
          { to: '/leave-requests', label: 'Leave Requests', icon: CalendarDays },
          { to: '/bills', label: 'Bills & Invoices', icon: Receipt },
          { to: '/complaints', label: 'Raise Complaint', icon: AlertTriangle },
          { to: '/food-rating', label: 'Food Ratings', icon: Star },
        ];
      default:
        return [];
    }
  };

  const navLinks = getLinks();

  return (
    <>
      {/* Mobile Sidebar overlay */}
      {isOpen && (
        <div
          onClick={toggleSidebar}
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col w-64 bg-white dark:bg-darkCard border-r border-slate-200 dark:border-darkBorder transition-all duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-200 dark:border-darkBorder">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-500 text-darkBg">
              <Utensils className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 dark:text-white tracking-wide">ServeU</h1>
              <p className="text-[10px] text-primary-600 dark:text-primary-400 font-semibold uppercase tracking-wider">AI SYSTEM</p>
            </div>
          </div>
        </div>

        {/* User Card */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-darkBorder bg-slate-50 dark:bg-[#111827] dark:bg-opacity-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-400 to-emerald-600 flex items-center justify-center font-bold text-white text-base shadow-inner uppercase">
              {user?.name?.substring(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{user?.name}</p>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-primary-400 bg-emerald-50 dark:bg-primary-950 px-2 py-0.5 rounded border border-emerald-200 dark:border-primary-900 inline-block mt-0.5">
                {role}
              </span>
            </div>
          </div>
        </div>

        {/* Links list */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => {
                  if (window.innerWidth < 1024) toggleSidebar();
                }}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-950 dark:to-emerald-900 border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-white font-semibold shadow-sm'
                      : 'text-slate-500 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-[#1a2333] hover:text-slate-800 dark:hover:text-white border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-gray-400 group-hover:text-slate-700 dark:group-hover:text-white'
                      }`}
                    />
                    <span>{link.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Logout bottom */}
        <div className="p-4 border-t border-slate-200 dark:border-darkBorder">
          <button
            onClick={logout}
            className="flex items-center justify-center w-full gap-3 px-4 py-3 text-sm font-semibold text-red-600 dark:text-red-400 hover:text-white bg-red-50 dark:bg-red-950 bg-opacity-100 dark:bg-opacity-10 hover:bg-red-600 dark:hover:bg-red-900 border border-red-200 dark:border-red-950 rounded-xl transition-all duration-200 group cursor-pointer"
          >
            <LogOut className="w-5 h-5 transition-transform duration-200 group-hover:-translate-x-1" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
