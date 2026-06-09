import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Users, UserPlus, ToggleLeft, ToggleRight, Loader } from 'lucide-react';

const Students = () => {
  const { addToast } = useToast();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  const fetchStudents = async () => {
    try {
      const res = await api.get('/admin/students');
      setStudents(res.data.data);
    } catch (err) {
      addToast('Error fetching students list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [addToast]);

  const onAddStudent = async (data) => {
    setAdding(true);
    try {
      await api.post('/auth/register-student', data);
      addToast('Student registered successfully!', 'success');
      reset();
      setIsModalOpen(false);
      fetchStudents();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to register student.', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'deactivated' : 'active';
    try {
      await api.patch(`/admin/students/${id}/status`, { status: nextStatus });
      addToast(`Student account ${nextStatus} successfully.`, 'success');
      fetchStudents();
    } catch (err) {
      addToast('Failed to toggle status.', 'error');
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
            Student Management
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Register new hostel student accounts, audit active directories, and deactivate inactive logins.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors shadow-md cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Student</span>
        </button>
      </div>

      {/* Students list table */}
      <div className="glass-panel overflow-hidden border border-darkBorder">
        {students.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-darkBorder text-xs text-gray-400 font-bold uppercase tracking-wider">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Roll Number</th>
                  <th className="p-4">Room & Hostel</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-darkBorder text-xs md:text-sm text-gray-300">
                {students.map((student) => (
                  <tr key={student._id} className="hover:bg-[#1a2333]/50 transition-colors">
                    <td className="p-4 font-bold text-white flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-300 uppercase text-xs">
                        {student.name.substring(0, 2)}
                      </div>
                      {student.name}
                    </td>
                    <td className="p-4 text-gray-400">{student.email}</td>
                    <td className="p-4 font-semibold">{student.studentDetails?.rollNo || 'N/A'}</td>
                    <td className="p-4 text-xs text-gray-400">
                      {student.studentDetails?.roomNo || 'N/A'}, {student.studentDetails?.hostelName || 'N/A'}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                        student.status === 'active'
                          ? 'bg-emerald-950 text-emerald-400 border-emerald-900'
                          : 'bg-slate-900 text-gray-400 border-slate-800'
                      }`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleToggleStatus(student._id, student.status)}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          student.status === 'active'
                            ? 'bg-red-950/20 border-red-900 text-red-400 hover:bg-red-600 hover:text-white'
                            : 'bg-emerald-950/20 border-emerald-900 text-emerald-400 hover:bg-emerald-600 hover:text-white'
                        }`}
                        title={student.status === 'active' ? 'Deactivate Student' : 'Activate Student'}
                      >
                        {student.status === 'active' ? (
                          <ToggleRight className="w-5 h-5" />
                        ) : (
                          <ToggleLeft className="w-5 h-5" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center p-8 text-gray-500 italic">No students registered yet.</div>
        )}
      </div>

      {/* Add Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="glass-panel w-full max-w-md overflow-hidden border border-darkBorder">
            <div className="p-4 border-b border-darkBorder bg-slate-900 flex justify-between items-center">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-emerald-400" />
                Add Student Account
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white font-bold">&times;</button>
            </div>

            <form onSubmit={handleSubmit(onAddStudent)} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase">Student Name</label>
                <input type="text" placeholder="e.g. Rahul Gupta" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('name', { required: true })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase">Email Address</label>
                <input type="email" placeholder="e.g. rahul@example.com" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('email', { required: true })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase">Password</label>
                <input type="password" placeholder="e.g. password123" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('password', { required: true })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase">Roll Number</label>
                  <input type="text" placeholder="22CS1090" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('rollNo')} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase">Room Number</label>
                  <input type="text" placeholder="A-201" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('roomNo')} />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase">Hostel Name</label>
                <input type="text" placeholder="Emerald Block A" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('hostelName')} />
              </div>

              <button
                type="submit"
                disabled={adding}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer mt-4"
              >
                Create Student Account
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
