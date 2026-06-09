import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { ClipboardList, Calendar, Download, RefreshCcw, Loader } from 'lucide-react';

const AttendanceReport = () => {
  const { addToast } = useToast();
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const { register, handleSubmit } = useForm();

  const onFetchReport = async (data) => {
    setLoading(true);
    setHasSearched(true);
    try {
      const res = await api.get('/attendance/report', {
        params: {
          type: 'daily',
          startDate: data.startDate,
          endDate: data.endDate,
        },
      });
      setReport(res.data.data.report);
    } catch (err) {
      addToast('Failed to generate attendance report.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
          Attendance Reports
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Audit meal attendance checks and dining uptake statistics for specific date ranges.
        </p>
      </div>

      {/* Date Range Selector */}
      <div className="glass-panel p-6 border border-darkBorder">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Generate Report Criteria</h3>
        
        <form onSubmit={handleSubmit(onFetchReport)} className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="grid grid-cols-2 gap-4 flex-1">
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase">Start Date</label>
              <input
                type="date"
                className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                {...register('startDate', { required: true })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase">End Date</label>
              <input
                type="date"
                className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                {...register('endDate', { required: true })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer h-fit shrink-0"
          >
            {loading ? (
              <>
                <Loader className="w-3.5 h-3.5 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Fetch Report</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Report results list */}
      {hasSearched && (
        <div className="glass-panel border border-darkBorder overflow-hidden">
          <div className="p-4 border-b border-darkBorder bg-slate-900/50">
            <h3 className="text-sm font-bold text-white">Aggregated Daily Audits</h3>
          </div>

          {loading ? (
            <div className="flex items-center justify-center p-12">
              <Loader className="w-8 h-8 animate-spin text-primary-500" />
            </div>
          ) : report.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 border-b border-darkBorder text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    <th className="p-4">Date</th>
                    <th className="p-4 text-center">Breakfast Served</th>
                    <th className="p-4 text-center">Lunch Served</th>
                    <th className="p-4 text-center">Dinner Served</th>
                    <th className="p-4 text-center">Total Students</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-darkBorder text-xs text-gray-300">
                  {report.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#1a2333]/50 transition-colors">
                      <td className="p-4 font-bold text-white flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-primary-400" />
                        {new Date(row.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="p-4 text-center font-semibold text-blue-400">
                        {row.breakfast} <span className="text-[10px] text-gray-500">({Math.round((row.breakfast / row.totalStudents) * 100)}%)</span>
                      </td>
                      <td className="p-4 text-center font-semibold text-emerald-400">
                        {row.lunch} <span className="text-[10px] text-gray-500">({Math.round((row.lunch / row.totalStudents) * 100)}%)</span>
                      </td>
                      <td className="p-4 text-center font-semibold text-amber-400">
                        {row.dinner} <span className="text-[10px] text-gray-500">({Math.round((row.dinner / row.totalStudents) * 100)}%)</span>
                      </td>
                      <td className="p-4 text-center font-bold text-gray-400">
                        {row.totalStudents}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center p-8 text-gray-500 italic">No dining records found for chosen range.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default AttendanceReport;
