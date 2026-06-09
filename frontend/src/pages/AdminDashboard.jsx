import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Users,
  Utensils,
  TrendingUp,
  AlertTriangle,
  Flame,
  ThumbsUp,
  Loader,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const AdminDashboard = () => {
  const { addToast } = useToast();
  const [kpis, setKpis] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [kpiRes, chartRes] = await Promise.all([
          api.get('/admin/dashboard-kpis'),
          api.get('/admin/dashboard-charts'),
        ]);
        setKpis(kpiRes.data.data);
        setCharts(chartRes.data.data);
      } catch (err) {
        addToast('Failed to load dashboard statistics.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [addToast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  const kpiCards = [
    { title: 'Total Students', value: kpis?.totalStudents || 0, icon: Users, color: 'from-blue-600 to-indigo-600', description: 'Active members registered' },
    { title: 'Meals Served Today', value: kpis?.mealsServedToday || 0, icon: Utensils, color: 'from-emerald-600 to-teal-600', description: 'Total breakfast, lunch, dinner' },
    { title: 'Revenue Collected', value: `INR ${kpis?.totalRevenue?.toLocaleString() || 0}`, icon: TrendingUp, color: 'from-primary-600 to-emerald-700', description: 'May collections paid' },
    { title: 'Pending Complaints', value: kpis?.pendingComplaints || 0, icon: AlertTriangle, color: 'from-amber-600 to-orange-600', description: 'Requiring action' },
    { title: 'Inventory Alerts', value: kpis?.lowStockAlerts || 0, icon: Flame, color: kpis?.lowStockAlerts > 0 ? 'from-rose-600 to-red-600' : 'from-slate-600 to-slate-700', description: 'Below minimum threshold' },
    { title: 'Food Waste Risk', value: `${kpis?.foodWastePct || 0}%`, icon: ThumbsUp, color: 'from-violet-600 to-purple-600', description: 'Average excess prepared' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
          Admin Dashboard
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Real-time metrics, analytics trends, and operations control for ServeU.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="glass-panel hover:translate-y-[-2px] transition-all duration-200 p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  {card.title}
                </span>
                <div className={`p-2 rounded-lg bg-gradient-to-tr ${card.color} text-white shadow-md`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-xl md:text-2xl font-black text-white">{card.value}</h3>
                <p className="text-[10px] text-gray-500 font-medium mt-1">{card.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Attendance Trend Chart */}
        <div className="glass-panel p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-white">Attendance Trend</h3>
            <p className="text-xs text-gray-400">Meals check-in counts over the last 7 days</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.attendanceTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorLu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorDi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222f47" vertical={false} />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#151c2c', borderColor: '#222f47', borderRadius: '12px' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="breakfast" name="Breakfast" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorBf)" />
                <Area type="monotone" dataKey="lunch" name="Lunch" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorLu)" />
                <Area type="monotone" dataKey="dinner" name="Dinner" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorDi)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Trend Chart */}
        <div className="glass-panel p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-white">Monthly Revenue</h3>
            <p className="text-xs text-gray-400">Total bill payments received (last 6 months)</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.revenueTrend || []} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222f47" vertical={false} />
                <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                <Tooltip formatter={(value) => [`INR ${value}`, 'Revenue']} contentStyle={{ backgroundColor: '#151c2c', borderColor: '#222f47', borderRadius: '12px' }} />
                <Bar dataKey="revenue" fill="#059669" radius={[4, 4, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Inventory Stock Chart */}
        <div className="glass-panel p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-white">Current Stock Levels</h3>
            <p className="text-xs text-gray-400">Comparison of current stock against minimum thresholds (in Kg)</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.inventoryUsage || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222f47" vertical={false} />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                <Tooltip formatter={(value) => [`${value} kg`, '']} contentStyle={{ backgroundColor: '#151c2c', borderColor: '#222f47', borderRadius: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="stock" name="Current Stock" fill="#047857" radius={[4, 4, 0, 0]} />
                <Bar dataKey="threshold" name="Min Warning Threshold" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Food Ratings Summary */}
        <div className="glass-panel p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-white">Average Food Ratings</h3>
            <p className="text-xs text-gray-400">Average star rating rated by students (scale 1-5)</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.foodRatings || []} layout="vertical" margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222f47" horizontal={false} />
                <XAxis type="number" domain={[0, 5]} stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis type="category" dataKey="name" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <Tooltip formatter={(value) => [`${value} / 5 Stars`, 'Rating']} contentStyle={{ backgroundColor: '#151c2c', borderColor: '#222f47', borderRadius: '12px' }} />
                <Bar dataKey="rating" fill="#fbbf24" radius={[0, 4, 4, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
