import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Calendar, AlertTriangle, FileText, CheckCircle, XCircle, Loader } from 'lucide-react';

const LeaveRequests = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'admin';
  const isStudent = user?.role === 'student';

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const endpoint = isStudent ? '/leaves/my-requests' : '/leaves';
      const res = await api.get(endpoint);
      setLeaves(res.data.data);
    } catch (err) {
      addToast('Failed to load leave records.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [isStudent, addToast]);

  const onSubmitLeave = async (data) => {
    try {
      await api.post('/leaves', {
        startDate: data.startDate,
        endDate: data.endDate,
        reason: data.reason,
      });
      addToast('Leave request submitted successfully!', 'success');
      reset();
      fetchLeaves();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error submitting leave.', 'error');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    setActionId(id);
    try {
      const comments = prompt(`Provide approval/rejection remarks for this leave (optional):`);
      await api.patch(`/leaves/${id}/status`, { status, comments });
      addToast(`Leave request ${status} successfully!`, 'success');
      fetchLeaves();
    } catch (err) {
      addToast('Failed to update leave status.', 'error');
    } finally {
      setActionId(null);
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
          Leave Requests
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          {isStudent
            ? 'Apply for hostel mess leave and track your approvals. Excludes marked days from invoice billing.'
            : 'Review and audit student leave requests. Approved leaves automatically deduct meal metrics and adjust billing.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Student application form */}
        {isStudent && (
          <div className="glass-panel p-6 space-y-4 h-fit">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              Apply for Leave
            </h3>
            
            <form onSubmit={handleSubmit(onSubmitLeave)} className="space-y-4">
              {/* Start Date */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Start Date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  {...register('startDate', { required: 'Start date is required' })}
                />
                {errors.startDate && <p className="text-[10px] text-red-400 font-semibold">{errors.startDate.message}</p>}
              </div>

              {/* End Date */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">End Date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  {...register('endDate', { required: 'End date is required' })}
                />
                {errors.endDate && <p className="text-[10px] text-red-400 font-semibold">{errors.endDate.message}</p>}
              </div>

              {/* Reason */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Reason</label>
                <textarea
                  placeholder="e.g. Going home for semester break"
                  rows={3}
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  {...register('reason', { required: 'Reason is required' })}
                />
                {errors.reason && <p className="text-[10px] text-red-400 font-semibold">{errors.reason.message}</p>}
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Submit Application
              </button>
            </form>
          </div>
        )}

        {/* Right column: Leaves history table */}
        <div className={`glass-panel border border-darkBorder overflow-hidden ${isStudent ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="p-4 border-b border-darkBorder bg-slate-900/50">
            <h3 className="text-sm font-bold text-white">Leave Requests Registry</h3>
          </div>
          
          {leaves.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 border-b border-darkBorder text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    {!isStudent && <th className="p-4">Student</th>}
                    <th className="p-4">Duration</th>
                    <th className="p-4">Days</th>
                    <th className="p-4">Reason</th>
                    <th className="p-4 text-center">Status</th>
                    {isAdmin && <th className="p-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-darkBorder text-xs text-gray-300">
                  {leaves.map((leave) => {
                    const diffTime = Math.abs(new Date(leave.endDate) - new Date(leave.startDate));
                    const daysCount = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
                    const isProcessing = actionId === leave._id;

                    return (
                      <tr key={leave._id} className="hover:bg-[#1a2333]/50 transition-colors">
                        {/* Student Name */}
                        {!isStudent && (
                          <td className="p-4">
                            <p className="font-bold text-white">{leave.studentId?.name}</p>
                            <p className="text-[9px] text-gray-500">Roll: {leave.studentId?.studentDetails?.rollNo || 'N/A'}</p>
                          </td>
                        )}
                        {/* Duration dates */}
                        <td className="p-4 font-semibold">
                          {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                        </td>
                        {/* Days count */}
                        <td className="p-4 text-xs font-semibold text-gray-400">
                          {daysCount} Day(s)
                        </td>
                        {/* Reason details */}
                        <td className="p-4 text-xs text-gray-400 max-w-xs truncate" title={leave.reason}>
                          {leave.reason}
                          {leave.comments && (
                            <span className="block text-[9px] text-gray-500 italic mt-0.5">Remark: {leave.comments}</span>
                          )}
                        </td>
                        {/* Status tag */}
                        <td className="p-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                            leave.status === 'approved'
                              ? 'bg-emerald-950 text-emerald-400 border-emerald-900'
                              : leave.status === 'rejected'
                              ? 'bg-red-950 text-red-400 border-red-900'
                              : 'bg-amber-950 text-amber-400 border-amber-900'
                          }`}>
                            {leave.status}
                          </span>
                        </td>
                        {/* Actions (Admin only) */}
                        {isAdmin && (
                          <td className="p-4 text-right">
                            {leave.status === 'pending' ? (
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => handleUpdateStatus(leave._id, 'approved')}
                                  disabled={isProcessing}
                                  className="p-1 rounded bg-emerald-900/30 hover:bg-emerald-600 border border-emerald-900 text-emerald-400 hover:text-white transition-colors cursor-pointer"
                                  title="Approve Leave"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleUpdateStatus(leave._id, 'rejected')}
                                  disabled={isProcessing}
                                  className="p-1 rounded bg-red-900/30 hover:bg-red-600 border border-red-900 text-red-400 hover:text-white transition-colors cursor-pointer"
                                  title="Reject Leave"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-[10px] text-gray-500 italic font-semibold">Audited</span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center p-8 text-gray-500 italic">No leave applications registered.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaveRequests;
