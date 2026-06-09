import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Bell, PlusCircle, User, Loader } from 'lucide-react';

const Notifications = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchAlerts = async () => {
    try {
      const res = await api.get('/notifications');
      setAlerts(res.data.data);
    } catch (err) {
      addToast('Error fetching announcements.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [addToast]);

  const onSendAlert = async (data) => {
    setSending(true);
    try {
      await api.post('/notifications', {
        title: data.title,
        message: data.message,
        targetRole: data.targetRole,
      });
      addToast('Announcement posted successfully!', 'success');
      reset();
      fetchAlerts();
    } catch (err) {
      addToast('Failed to post announcement.', 'error');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
          Announcements Hub
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          {isAdmin
            ? 'Broadcast system notifications, bill payment reminders, or holiday notices.'
            : 'Stay updated with active alerts, bill reminders, and schedule updates from mess operators.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Post Form (Admin only) */}
        {isAdmin && (
          <div className="glass-panel p-6 h-fit space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-emerald-400" />
              Broadcast Announcement
            </h3>

            <form onSubmit={handleSubmit(onSendAlert)} className="space-y-4">
              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Title</label>
                <input
                  type="text"
                  placeholder="e.g. June Bills Generated"
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  {...register('title', { required: 'Title is required' })}
                />
                {errors.title && <p className="text-[10px] text-red-400 font-semibold">{errors.title.message}</p>}
              </div>

              {/* Message */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Message Body</label>
                <textarea
                  placeholder="Type your message details here..."
                  rows={4}
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  {...register('message', { required: 'Message is required' })}
                />
                {errors.message && <p className="text-[10px] text-red-400 font-semibold">{errors.message.message}</p>}
              </div>

              {/* Target Role */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Target Audience</label>
                <select
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer"
                  {...register('targetRole', { required: true })}
                >
                  <option value="all">All Members</option>
                  <option value="student">Students Only</option>
                  <option value="staff">Staff Only</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                {sending ? 'Broadcasting...' : 'Send Broadcast'}
              </button>
            </form>
          </div>
        )}

        {/* Notices Board */}
        <div className={`glass-panel border border-darkBorder overflow-hidden ${isAdmin ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="p-4 border-b border-darkBorder bg-slate-900/50">
            <h3 className="text-sm font-bold text-white">Notice Board</h3>
          </div>

          {alerts.length > 0 ? (
            <div className="divide-y divide-darkBorder max-h-[70vh] overflow-y-auto">
              {alerts.map((alert) => (
                <div key={alert._id} className="p-5 hover:bg-[#1a2333]/20 transition-colors flex gap-4">
                  <div className="p-3 bg-[#111827] border border-darkBorder rounded-xl text-emerald-400 shrink-0 h-fit">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <div className="flex justify-between items-center flex-wrap gap-2">
                      <h4 className="text-sm md:text-base font-bold text-white">{alert.title}</h4>
                      <span className="text-[10px] font-bold text-primary-400 bg-primary-950 px-2 py-0.5 rounded border border-primary-900 uppercase">
                        to: {alert.targetRole}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed font-semibold">{alert.message}</p>
                    <div className="flex justify-between items-center text-[10px] text-gray-500 font-semibold pt-1">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-gray-500" />
                        by: {alert.sentBy?.name || 'Administrator'}
                      </span>
                      <span>{new Date(alert.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-12 text-gray-500 italic">Notice board is empty.</div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Notifications;
