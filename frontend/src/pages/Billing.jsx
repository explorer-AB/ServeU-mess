import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Receipt, PlusCircle, AlertCircle, FileText, Download, Loader } from 'lucide-react';

const Billing = () => {
  const { addToast } = useToast();
  const [bills, setBills] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [applyingFee, setApplyingFee] = useState(false);

  const { register, handleSubmit, reset } = useForm();
  const { register: regFee, handleSubmit: handleFeeSubmit } = useForm();

  const fetchBillsAndStudents = async () => {
    try {
      const [billRes, studentRes] = await Promise.all([
        api.get('/billing'),
        api.get('/admin/students'),
      ]);
      setBills(billRes.data.data);
      setStudents(studentRes.data.data.filter((s) => s.status === 'active'));
    } catch (err) {
      addToast('Failed to load billing metrics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBillsAndStudents();
  }, [addToast]);

  const onGenerateBills = async (data) => {
    setGenerating(true);
    try {
      await api.post('/billing/generate', {
        studentId: data.studentId || undefined,
        billingPeriod: data.billingPeriod,
        startDate: data.startDate,
        endDate: data.endDate,
        lateFee: Number(data.lateFee) || 0,
      });
      addToast('Bill statements generated successfully!', 'success');
      reset();
      fetchBillsAndStudents();
    } catch (err) {
      addToast('Failed to generate bills.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const onApplyLateFee = async (data) => {
    setApplyingFee(true);
    try {
      await api.post('/billing/apply-late-fee', {
        billingPeriod: data.feeBillingPeriod,
      });
      addToast('Late fee penalties applied successfully!', 'success');
      fetchBillsAndStudents();
    } catch (err) {
      addToast('Failed to apply late fees.', 'error');
    } finally {
      setApplyingFee(false);
    }
  };

  const handleOpenInvoice = (url) => {
    if (!url) return;
    window.open(`http://localhost:5000${url}`, '_blank');
  };

  const handleToggleBillStatus = async (billId, currentStatus) => {
    const nextStatus = currentStatus === 'paid' ? 'unpaid' : 'paid';
    const confirmMsg = `Are you sure you want to mark this bill as ${nextStatus.toUpperCase()}?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      await api.put(`/billing/${billId}/status`, { status: nextStatus });
      addToast(`Bill marked as ${nextStatus} successfully!`, 'success');
      fetchBillsAndStudents();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update bill status.', 'error');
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
          Billing & Invoicing Console
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Generate monthly invoices, verify payment settlements, and apply late fee penalties.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Generate Bills & Apply Late Fees Forms */}
        <div className="space-y-6">
          {/* Generate Bills Card */}
          <div className="glass-panel p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-emerald-400" />
              Generate Invoices
            </h3>

            <form onSubmit={handleSubmit(onGenerateBills)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase">Billing Period</label>
                <input type="text" placeholder="e.g. May 2026" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('billingPeriod', { required: true })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase">Start Date</label>
                  <input type="date" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('startDate', { required: true })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase">End Date</label>
                  <input type="date" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...register('endDate', { required: true })} />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase">Target Student (Optional)</label>
                <select className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white cursor-pointer" {...register('studentId')}>
                  <option value="">All Students (Batch Process)</option>
                  {students.map((s) => (
                    <option key={s._id} value={s._id}>{s.name} ({s.studentDetails?.rollNo})</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={generating}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer mt-4"
              >
                {generating ? 'Processing Batch...' : 'Generate/Update Bills'}
              </button>
            </form>
          </div>

          {/* Apply Late Fees Card */}
          <div className="glass-panel p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              Apply Late Fees
            </h3>

            <form onSubmit={handleFeeSubmit(onApplyLateFee)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase">Billing Period</label>
                <input type="text" placeholder="e.g. May 2026" className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white" {...regFee('feeBillingPeriod', { required: true })} />
              </div>

              <button
                type="submit"
                disabled={applyingFee}
                className="w-full py-2.5 bg-red-950/40 hover:bg-red-900 border border-red-900 text-red-400 hover:text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                {applyingFee ? 'Applying Penalty...' : 'Apply Penalty Fee'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Invoices Registry */}
        <div className="glass-panel border border-darkBorder overflow-hidden lg:col-span-2">
          <div className="p-4 border-b border-darkBorder bg-slate-900/50">
            <h3 className="text-sm font-bold text-white">Invoices & Statements Registry</h3>
          </div>

          {bills.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 border-b border-darkBorder text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    <th className="p-4">Student</th>
                    <th className="p-4">Period</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-darkBorder text-xs text-gray-300">
                  {bills.map((bill) => (
                    <tr key={bill._id} className="hover:bg-[#1a2333]/50 transition-colors">
                      <td className="p-4">
                        <p className="font-bold text-white">{bill.studentId?.name}</p>
                        <p className="text-[9px] text-gray-500">Roll: {bill.studentId?.studentDetails?.rollNo || 'N/A'}</p>
                      </td>
                      <td className="p-4 font-semibold text-gray-400">{bill.billingPeriod}</td>
                      <td className="p-4 font-bold text-white">INR {bill.totalAmount.toLocaleString()}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          bill.status === 'paid' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
                        }`}>
                          {bill.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {bill.status === 'unpaid' ? (
                            <button
                              onClick={() => handleToggleBillStatus(bill._id, bill.status)}
                              className="px-2 py-1 bg-emerald-950 hover:bg-emerald-900 border border-emerald-900 text-emerald-400 hover:text-white transition-colors rounded text-[10px] font-bold cursor-pointer shrink-0"
                              title="Mark Paid (Cash)"
                            >
                              Mark Paid
                            </button>
                          ) : (
                            <button
                              onClick={() => handleToggleBillStatus(bill._id, bill.status)}
                              className="px-2 py-1 bg-slate-900 hover:bg-slate-800 border border-darkBorder text-gray-500 hover:text-red-400 transition-colors rounded text-[10px] font-bold cursor-pointer shrink-0"
                              title="Mark Unpaid"
                            >
                              Mark Unpaid
                            </button>
                          )}
                          <button
                            onClick={() => handleOpenInvoice(bill.invoicePdfUrl)}
                            className="p-1 rounded bg-slate-900 hover:bg-slate-800 border border-darkBorder hover:text-white transition-colors cursor-pointer shrink-0"
                            title="Download PDF Invoice"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center p-8 text-gray-500 italic">No bill transactions registered.</div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Billing;
