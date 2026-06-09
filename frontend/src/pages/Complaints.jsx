import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { AlertTriangle, PlusCircle, Paperclip, CheckCircle2, UserCheck, Loader, ImageIcon } from 'lucide-react';

const Complaints = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isStudent = user?.role === 'student';
  const isAdmin = user?.role === 'admin';
  const isStaff = user?.role === 'staff';

  const [complaints, setComplaints] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const fetchComplaints = async () => {
    try {
      const endpoint = isStudent ? '/complaints/my-complaints' : '/complaints';
      const res = await api.get(endpoint);
      setComplaints(res.data.data);
    } catch (err) {
      addToast('Error fetching complaints list.', 'error');
    }
  };

  const fetchStaff = async () => {
    if (isAdmin) {
      try {
        const res = await api.get('/admin/staff');
        setStaffMembers(res.data.data);
      } catch (err) {
        console.error('Error fetching staff list:', err);
      }
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchComplaints(), fetchStaff()]);
      setLoading(false);
    };
    init();
  }, [isStudent, addToast]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const onSubmitComplaint = async (data) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      await api.post('/complaints', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      addToast('Complaint registered successfully!', 'success');
      reset();
      setSelectedFile(null);
      fetchComplaints();
    } catch (err) {
      addToast('Failed to file complaint.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssign = async (complaintId, staffId) => {
    if (!staffId) return;
    setActionId(complaintId);
    try {
      await api.patch(`/complaints/${complaintId}/assign`, { assignedTo: staffId });
      addToast('Complaint assigned successfully.', 'success');
      fetchComplaints();
    } catch (err) {
      addToast('Failed to assign complaint.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleResolve = async (complaintId) => {
    const resolutionDetails = prompt('Enter resolution summary details:');
    if (!resolutionDetails) return;

    setActionId(complaintId);
    try {
      await api.patch(`/complaints/${complaintId}/resolve`, { resolutionDetails });
      addToast('Complaint marked as resolved.', 'success');
      fetchComplaints();
    } catch (err) {
      addToast('Failed to resolve complaint.', 'error');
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
          Complaints Desk
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          {isStudent
            ? 'Report kitchen issues, pantry bugs, or hostel items. Attach images for warden audits.'
            : isStaff
            ? 'Assigned complaints list (Read-Only). Operations team can view details to repair/inspected.'
            : 'Track, assign, and resolve student complaints and maintain mess hygiene.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Form: Student filing */}
        {isStudent && (
          <div className="glass-panel p-6 h-fit space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-emerald-400" />
              File a Complaint
            </h3>
            
            <form onSubmit={handleSubmit(onSubmitComplaint)} className="space-y-4">
              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Title / Subject</label>
                <input
                  type="text"
                  placeholder="e.g. Water dispenser filter choked"
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  {...register('title', { required: 'Title is required' })}
                />
                {errors.title && <p className="text-[10px] text-red-400 font-semibold">{errors.title.message}</p>}
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Description</label>
                <textarea
                  placeholder="Provide detailed description of the issue..."
                  rows={4}
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  {...register('description', { required: 'Description is required' })}
                />
                {errors.description && <p className="text-[10px] text-red-400 font-semibold">{errors.description.message}</p>}
              </div>

              {/* Image Upload */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-300 block">Attach Image Evidence</label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 px-4 py-2 bg-[#111827] hover:bg-[#1a2333] border border-darkBorder rounded-xl cursor-pointer text-xs text-gray-300 hover:text-white transition-colors">
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>{selectedFile ? 'Change File' : 'Choose File'}</span>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                  {selectedFile && (
                    <span className="text-[10px] text-primary-400 truncate max-w-[150px] font-semibold">
                      {selectedFile.name}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <span>Submit Complaint</span>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Complaints list */}
        <div className={`glass-panel border border-darkBorder overflow-hidden ${isStudent ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="p-4 border-b border-darkBorder bg-slate-900/50">
            <h3 className="text-sm font-bold text-white">Registry List</h3>
          </div>

          {complaints.length > 0 ? (
            <div className="divide-y divide-darkBorder">
              {complaints.map((c) => {
                const isHandling = actionId === c._id;
                return (
                  <div key={c._id} className="p-5 hover:bg-[#1a2333]/20 transition-colors flex flex-col md:flex-row md:items-start justify-between gap-4">
                    
                    {/* Left: Complaint Text details */}
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm md:text-base font-bold text-white">{c.title}</h4>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                          c.status === 'resolved'
                            ? 'bg-emerald-950 text-emerald-400 border-emerald-900'
                            : c.status === 'assigned'
                            ? 'bg-blue-950 text-blue-400 border-blue-900'
                            : 'bg-amber-950 text-amber-400 border-amber-900'
                        }`}>
                          {c.status}
                        </span>
                      </div>
                      
                      <p className="text-xs text-gray-400 leading-relaxed">{c.description}</p>
                      
                      {!isStudent && (
                        <p className="text-[10px] text-gray-500 font-semibold">
                          Raised by: <span className="text-gray-300">{c.studentId?.name}</span> (Room: {c.studentId?.studentDetails?.roomNo || 'N/A'}) &bull; {new Date(c.createdAt).toLocaleDateString()}
                        </p>
                      )}

                      {/* Image Preview attachment */}
                      {c.imageUrl && (
                        <div className="pt-2">
                          <a href={c.imageUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#111827] border border-darkBorder hover:border-slate-700 text-[10px] text-gray-300 hover:text-white rounded-lg transition-colors">
                            <ImageIcon className="w-3.5 h-3.5 text-primary-400" />
                            <span>View Attached Evidence Image</span>
                          </a>
                        </div>
                      )}

                      {/* Resolution details */}
                      {c.status === 'resolved' && (
                        <div className="p-3 bg-emerald-950/20 border border-emerald-900/50 rounded-xl mt-2 text-xs">
                          <span className="font-bold text-emerald-400 block mb-0.5">Resolution remarks:</span>
                          <p className="text-gray-300 italic">"{c.resolutionDetails}"</p>
                          {c.resolvedAt && (
                            <span className="block text-[9px] text-gray-500 text-right mt-1">
                              Resolved on: {new Date(c.resolvedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right: Admin Actions (Assign / Resolve) */}
                    {isAdmin && (
                      <div className="flex flex-col gap-2 shrink-0 md:text-right md:items-end">
                        {/* Assignment select */}
                        {c.status === 'pending' && (
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Assign Operator</label>
                            <select
                              defaultValue=""
                              disabled={isHandling}
                              onChange={(e) => handleAssign(c._id, e.target.value)}
                              className="px-2 py-1 bg-[#111827] border border-darkBorder rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer"
                            >
                              <option value="" disabled>-- Select Staff --</option>
                              {staffMembers.map((s) => (
                                <option key={s._id} value={s._id}>{s.name} ({s.staffDetails?.designation || 'Staff'})</option>
                              ))}
                            </select>
                          </div>
                        )}

                        {/* Assign Info text if assigned */}
                        {c.status === 'assigned' && c.assignedTo && (
                          <p className="text-xs text-gray-400 font-semibold flex items-center gap-1">
                            <UserCheck className="w-4 h-4 text-blue-400" />
                            Assigned to: <span className="text-white">{c.assignedTo.name}</span>
                          </p>
                        )}

                        {/* Resolve button */}
                        {c.status !== 'resolved' && (
                          <button
                            onClick={() => handleResolve(c._id)}
                            disabled={isHandling}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Resolved</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Staff status check */}
                    {isStaff && c.status === 'assigned' && c.assignedTo?._id === user?._id && (
                      <div className="shrink-0 flex items-center gap-1.5 text-xs text-blue-400 font-bold bg-blue-950/20 border border-blue-900/50 px-3 py-1.5 rounded-xl">
                        <UserCheck className="w-4 h-4" />
                        <span>Assigned to you</span>
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center p-12 text-gray-500 italic">No complaints registered in the registry.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Complaints;
