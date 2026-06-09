import React, { useState } from 'react';
import { Menu, Sun, Moon, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const { addToast } = useToast();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      addToast('New passwords do not match.', 'error');
      return;
    }
    if (newPassword.length < 6) {
      addToast('New password must be at least 6 characters long.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.put('/auth/update-password', { currentPassword, newPassword });
      addToast('Password changed successfully!', 'success');
      setIsModalOpen(false);
      resetForm();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update password.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <header className="flex items-center justify-between h-16 px-6 bg-white dark:bg-darkCard border-b border-slate-200 dark:border-darkBorder transition-colors duration-200">
        {/* Mobile Toggle & Welcome */}
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="hidden sm:block">
            <p className="text-xs text-slate-400 dark:text-gray-400 font-medium">Welcome back,</p>
            <h2 className="text-sm font-semibold text-slate-800 dark:text-white">{user?.name}</h2>
          </div>
        </div>

        {/* Date, Theme Toggle & Profile */}
        <div className="flex items-center gap-3">
          {/* Live status date */}
          <div className="hidden md:flex items-center px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-darkBorder text-xs text-slate-700 dark:text-primary-400 font-semibold uppercase tracking-wider">
            {today}
          </div>

          {/* Light/Dark Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-darkBorder text-slate-600 dark:text-yellow-400 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-sm"
            title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-500 fill-amber-500/20" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          {/* User profile dropdown triggers settings */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 pl-3 border-l border-slate-200 dark:border-darkBorder hover:opacity-85 transition-all cursor-pointer text-left focus:outline-none"
            title="Change Password"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold uppercase text-xs">
              {user?.name?.substring(0, 1)}
            </div>
            <div className="hidden sm:block">
              <span className="block text-xs font-semibold text-slate-600 dark:text-gray-300 leading-tight">
                {user?.email}
              </span>
              <span className="block text-[9px] text-gray-500 dark:text-gray-400 font-medium tracking-wide">
                Click to Change Password
              </span>
            </div>
          </button>
        </div>
      </header>

      {/* Change Password Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-sm overflow-hidden border border-darkBorder bg-white dark:bg-darkCard shadow-2xl rounded-2xl">
            <div className="p-4 border-b border-darkBorder bg-slate-900 flex justify-between items-center">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-emerald-400" />
                Change Password
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                className="text-gray-400 hover:text-white font-bold text-lg focus:outline-none"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handlePasswordChange} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 dark:text-gray-400 font-bold uppercase tracking-wider">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 dark:text-gray-400 font-bold uppercase tracking-wider">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 dark:text-gray-400 font-bold uppercase tracking-wider">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer mt-4 flex items-center justify-center gap-2"
              >
                {submitting ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
