import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  ClipboardCheck,
  Package2,
  AlertOctagon,
  Clock,
  ArrowRight,
  ShieldCheck,
  Loader,
} from 'lucide-react';

const StaffDashboard = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    lowStockCount: 0,
    assignedComplaints: 0,
    mealsCheckedToday: 0,
    currentMealType: '',
  });

  useEffect(() => {
    const fetchStaffStats = async () => {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        const [invRes, compRes, attRes] = await Promise.all([
          api.get('/inventory'),
          api.get('/complaints'),
          api.get(`/attendance/date/${todayStr}`),
        ]);

        // Calculate low stock items
        const lowStockCount = invRes.data.data.filter((item) => item.quantity <= item.minThreshold).length;
        
        // Calculate pending complaints
        const assignedComplaints = compRes.data.data.filter((c) => c.status !== 'resolved').length;

        // Calculate meals marked today
        let mealsCheckedToday = 0;
        attRes.data.data.forEach((att) => {
          if (att.meals.breakfast) mealsCheckedToday++;
          if (att.meals.lunch) mealsCheckedToday++;
          if (att.meals.dinner) mealsCheckedToday++;
        });

        // Determine current meal type based on hour
        const hour = new Date().getHours();
        let currentMealType = 'Breakfast';
        if (hour >= 11 && hour < 16) currentMealType = 'Lunch';
        else if (hour >= 16) currentMealType = 'Dinner';

        setStats({
          lowStockCount,
          assignedComplaints,
          mealsCheckedToday,
          currentMealType,
        });
      } catch (err) {
        addToast('Error fetching staff metrics.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchStaffStats();
  }, [addToast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
          Staff Console
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Quick access panel for marking attendance, updating pantry stocks, and viewing requests.
        </p>
      </div>

      {/* Grid Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Attendance card */}
        <div className="glass-panel p-6 flex flex-col justify-between hover:border-emerald-900 transition-colors">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Attendance Status</h3>
            <div className="p-2.5 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-900">
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Active meal window</p>
            <h4 className="text-xl font-extrabold text-white mt-1">{stats.currentMealType} check-in</h4>
            <p className="text-xs text-gray-500 mt-1">{stats.mealsCheckedToday} check-ins marked today</p>
          </div>
          <button
            onClick={() => navigate('/attendance')}
            className="mt-6 w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer"
          >
            <span>Open Attendance Sheet</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Inventory alert card */}
        <div className="glass-panel p-6 flex flex-col justify-between hover:border-slate-800 transition-colors">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Kitchen Pantry</h3>
            <div className="p-2.5 rounded-xl bg-slate-900 text-primary-400 border border-slate-800">
              <Package2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Stock Alert status</p>
            <h4 className={`text-xl font-extrabold mt-1 ${stats.lowStockCount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
              {stats.lowStockCount > 0 ? `${stats.lowStockCount} items running low` : 'All ingredients stocked'}
            </h4>
            <p className="text-xs text-gray-500 mt-1">Review minimum stock levels to trigger orders</p>
          </div>
          <button
            onClick={() => navigate('/inventory')}
            className="mt-6 w-full flex items-center justify-center gap-2 py-2.5 bg-[#1f2937] hover:bg-[#374151] border border-darkBorder text-gray-200 font-bold rounded-xl text-sm transition-colors cursor-pointer"
          >
            <span>Manage Inventory</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Active complaints card */}
        <div className="glass-panel p-6 flex flex-col justify-between hover:border-amber-950/40 transition-colors">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Active Complaints</h3>
            <div className={`p-2.5 rounded-xl border ${stats.assignedComplaints > 0 ? 'bg-amber-950/30 text-amber-400 border-amber-900' : 'bg-slate-900 text-gray-400 border-slate-800'}`}>
              <AlertOctagon className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Warden assignments</p>
            <h4 className="text-xl font-extrabold text-white mt-1">
              {stats.assignedComplaints > 0 ? `${stats.assignedComplaints} unresolved issues` : 'Clean sheet! No complaints'}
            </h4>
            <p className="text-xs text-gray-500 mt-1">Students raised feedback needing inspection</p>
          </div>
          <button
            onClick={() => navigate('/complaints')}
            className="mt-6 w-full flex items-center justify-center gap-2 py-2.5 bg-[#1f2937] hover:bg-[#374151] border border-darkBorder text-gray-200 font-bold rounded-xl text-sm transition-colors cursor-pointer"
          >
            <span>Review Complaints</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Staff duties details card */}
      <div className="glass-panel p-6">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          System Operational Guidelines
        </h3>
        <ul className="space-y-3 text-xs text-gray-400">
          <li className="flex items-start gap-2">
            <Clock className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>Mark attendance promptly during each dining session. The marked counts directly impact automatic inventory depletion.</span>
          </li>
          <li className="flex items-start gap-2">
            <Clock className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>Add stock entries whenever new raw material is purchased/delivered. Always log the exact quantity in grams or units.</span>
          </li>
          <li className="flex items-start gap-2">
            <Clock className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>Read complaints raised by students. While staff has read-only access to complains, issues should be escalated verbally to the admin for resolution.</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default StaffDashboard;
