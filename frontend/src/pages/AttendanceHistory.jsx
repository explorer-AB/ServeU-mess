import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Calendar, CheckCircle2, XCircle, Loader } from 'lucide-react';

const AttendanceHistory = () => {
  const { addToast } = useToast();
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/attendance/my-history');
        setHistory(res.data.data);
        setStats(res.data.stats);
      } catch (err) {
        addToast('Failed to load your attendance log.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [addToast]);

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
          My Attendance Logs
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Review your dining check-in history and monthly consumption statistics.
        </p>
      </div>

      {/* Grid details */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-5 text-center">
          <span className="text-xs text-gray-500 block uppercase font-bold">Breakfasts Consumed</span>
          <span className="text-3xl font-black text-white mt-1 block">{stats?.breakfastCount || 0}</span>
        </div>
        <div className="glass-panel p-5 text-center">
          <span className="text-xs text-gray-500 block uppercase font-bold">Lunches Consumed</span>
          <span className="text-3xl font-black text-white mt-1 block">{stats?.lunchCount || 0}</span>
        </div>
        <div className="glass-panel p-5 text-center">
          <span className="text-xs text-gray-500 block uppercase font-bold">Dinners Consumed</span>
          <span className="text-3xl font-black text-white mt-1 block">{stats?.dinnerCount || 0}</span>
        </div>
        <div className="glass-panel p-5 text-center border-emerald-900 bg-emerald-950/20">
          <span className="text-xs text-emerald-400 block uppercase font-bold">Total Meals Served</span>
          <span className="text-3xl font-black text-emerald-400 mt-1 block">{stats?.totalMeals || 0}</span>
        </div>
      </div>

      {/* Attendance Log Table */}
      <div className="glass-panel border border-darkBorder overflow-hidden">
        <div className="p-4 border-b border-darkBorder bg-slate-900/50">
          <h3 className="text-sm font-bold text-white">Daily Meal History</h3>
        </div>

        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-darkBorder text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  <th className="p-4">Date</th>
                  <th className="p-4 text-center">Breakfast</th>
                  <th className="p-4 text-center">Lunch</th>
                  <th className="p-4 text-center">Dinner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-darkBorder text-xs text-gray-300">
                {history.map((record) => (
                  <tr key={record._id} className="hover:bg-[#1a2333]/50 transition-colors">
                    <td className="p-4 font-bold text-white flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary-400" />
                      {new Date(record.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="p-4 text-center">
                      {record.meals?.breakfast ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto fill-emerald-950/50" />
                      ) : (
                        <XCircle className="w-5 h-5 text-gray-600 mx-auto" />
                      )}
                    </td>
                    <td className="p-4 text-center">
                      {record.meals?.lunch ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto fill-emerald-950/50" />
                      ) : (
                        <XCircle className="w-5 h-5 text-gray-600 mx-auto" />
                      )}
                    </td>
                    <td className="p-4 text-center">
                      {record.meals?.dinner ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto fill-emerald-950/50" />
                      ) : (
                        <XCircle className="w-5 h-5 text-gray-600 mx-auto" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center p-8 text-gray-500 italic">No attendance history logged.</div>
        )}
      </div>
    </div>
  );
};

export default AttendanceHistory;
