import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Users, UserPlus, Trash, Loader } from 'lucide-react';

const Staff = () => {
  const { addToast } = useToast();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  const fetchStaff = async () => {
    try {
      const res = await api.get('/admin/staff');
      setStaff(res.data.data);
    } catch (err) {
      addToast('Error fetching staff list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [addToast]);

  const onAddStaff = async (data) => {
    setAdding(true);
    try {
      await api.post('/auth/register-staff', data);
      addToast('Staff registered successfully!', 'success');
      reset();
      setIsModalOpen(false);
      fetchStaff();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to register staff.', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveStaff = async (id) => {
    if (!confirm('Are you sure you want to remove this staff member?')) return;
    try {
      await api.delete(`/admin/staff/${id}`);
      addToast('Staff member removed successfully.', 'success');
      fetchStaff();
    } catch (err) {
      addToast('Failed to remove staff member.', 'error');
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
            Staff Management
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Register new mess operators, supervisors, and chefs, and audit their active credentials.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors shadow-md cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Staff member</span>
        </button>
      </div>

      {/* Staff list table */}
      <div className="glass-panel overflow-hidden border border-darkBorder">
        {staff.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-darkBorder text-xs text-gray-400 font-bold uppercase tracking-wider">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Designation</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-darkBorder text-xs md:text-sm text-gray-300">
                {staff.map((s) => (
                  <tr key={s._id} className="hover:bg-[#1a2333]/50 transition-colors">
                    <td className="p-4 font-bold text-white flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-300 uppercase text-xs">
                        {s.name.substring(0, 2)}
                      </div>
                      {s.name}
                    </td>
                    <td className="p-4 text-gray-400">{s.email}</td>
                    <td className="p-4 font-semibold text-primary-400">{s.staffDetails?.designation || 'Supervisor'}</td>
                    <td className="p-4 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border bg-emerald-950 text-emerald-400 border-emerald-900">
                        {s.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleRemoveStaff(s._id)}
                        className="p-1.5 rounded-lg border border-red-900 bg-red-950/20 text-red-400 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                        title="Remove Staff Member"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center p-8 text-gray-500 italic">No staff members registered yet.</div>
        )}
      </div>

      {/* Add Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="glass-panel w-full max-w-md overflow-hidden border border-darkBorder">
            <div className="p-4 border-b border-darkBorder bg-slate-900 flex justify-between items-center">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-emerald-400" />
                Add Staff Account
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white font-bold">&times;</button>
            </div>

            <form onSubmit={handleSubmit(onAddStaff)} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase">Staff Name</label>
                <input type="text" placeholder="e.g. Ramesh Singh" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('name', { required: true })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase">Email Address</label>
                <input type="email" placeholder="e.g. ramesh@example.com" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('email', { required: true })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase">Password</label>
                <input type="password" placeholder="e.g. password123" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('password', { required: true })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase">Designation</label>
                <input type="text" placeholder="e.g. Kitchen Supervisor" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('designation', { required: true })} />
              </div>

              <button
                type="submit"
                disabled={adding}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer mt-4"
              >
                Create Staff Account
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Staff;
