import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  User,
  Coffee,
  Sun,
  Moon,
  Calendar,
  CreditCard,
  Bell,
  ArrowRight,
  Loader,
} from 'lucide-react';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/student/dashboard');
        setData(res.data.data);
      } catch (err) {
        addToast('Error loading student dashboard statistics.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [addToast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  const welcome = data?.welcomeCard;
  const menu = data?.todayMenu;
  const att = data?.attendanceSummary;
  const bill = data?.currentBill;
  const leave = data?.leaveStatus;
  const notifications = data?.notifications || [];

  return (
    <div className="space-y-8">
      {/* Welcome Card & Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Profile Welcome Card */}
        <div className="glass-panel p-6 flex flex-col justify-between bg-gradient-to-tr from-white via-white to-emerald-50/50 dark:from-darkCard dark:via-darkCard dark:to-emerald-950/20 lg:col-span-1 relative overflow-hidden">
          <div className="absolute top-[-40px] right-[-40px] w-32 h-32 bg-emerald-500 rounded-full blur-[80px] opacity-10 dark:opacity-20" />
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xl shadow-lg uppercase">
              {welcome?.name?.substring(0, 2)}
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Student Profile</p>
              <h2 className="text-xl font-black text-white mt-0.5">{welcome?.name}</h2>
              <p className="text-xs text-gray-400 mt-1">
                Roll No: <span className="font-semibold text-white">{welcome?.rollNo}</span>
              </p>
              <p className="text-xs text-gray-400">
                Room: <span className="font-semibold text-white">{welcome?.roomNo}</span>
              </p>
            </div>
          </div>
          <div className="mt-8 pt-4 border-t border-darkBorder flex justify-between text-xs text-gray-400">
            <div>
              <span className="block text-gray-500 uppercase text-[9px] font-bold tracking-wider">Block</span>
              <span className="font-semibold text-white text-xs">Emerald A</span>
            </div>
            <div className="text-right">
              <span className="block text-gray-500 uppercase text-[9px] font-bold tracking-wider">Billing Model</span>
              <span className="font-semibold text-emerald-400 text-xs">Day-Based</span>
            </div>
          </div>
        </div>

        {/* My QR Code Card */}
        <div className="glass-panel p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">My QR ID</h3>
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-900 uppercase">Active</span>
          </div>
          <div className="flex flex-col items-center justify-center py-4">
            {welcome?._id ? (
              <div className="bg-white p-2 rounded-xl shadow-lg border-2 border-emerald-500/20">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${welcome._id}&color=10b981`}
                  alt="Student QR Code ID"
                  className="w-28 h-28"
                  loading="lazy"
                />
              </div>
            ) : (
              <div className="w-28 h-28 bg-[#111827] rounded-xl flex items-center justify-center border border-darkBorder">
                <span className="text-[10px] text-gray-500">Loading QR...</span>
              </div>
            )}
            <p className="text-[10px] text-gray-400 text-center mt-3 leading-tight max-w-[180px]">
              Scan at the counter to log your meal attendance automatically.
            </p>
          </div>
        </div>


        {/* Current Bill Summary Card */}
        <div className="glass-panel p-6 flex flex-col justify-between relative">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Outstanding Bill</h3>
            <div className={`p-2 rounded-lg text-xs font-bold uppercase ${
              bill?.status === 'paid' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' : 'bg-amber-950 text-amber-400 border border-amber-900'
            }`}>
              {bill?.status || 'No Bill'}
            </div>
          </div>
          <div className="mt-6">
            {bill ? (
              <>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{bill.billingPeriod}</p>
                <h4 className="text-3xl font-black text-white mt-1">INR {bill.totalAmount.toLocaleString()}</h4>
                <p className="text-xs text-gray-400 mt-1">Consumed: <span className="font-semibold text-white">{bill.consumedDays} Days</span> (Leaves: {bill.totalDays - bill.consumedDays} Days)</p>
              </>
            ) : (
              <p className="text-sm text-gray-500">No bills generated for your account yet.</p>
            )}
          </div>
          <button
            onClick={() => navigate('/bills')}
            className="mt-6 w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            <span>View Invoice & Pay</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Menu & Leave Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Today's Menu */}
        <div className="glass-panel p-6 lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-base font-bold text-white">Today's Menu ({menu?.dayOfWeek})</h3>
            <p className="text-xs text-gray-400">Fresh and healthy meals served daily</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
            {/* Breakfast */}
            <div className="bg-[#111827] border border-darkBorder p-4 rounded-xl flex flex-col gap-2">
              <div className="flex items-center gap-2 text-blue-400">
                <Coffee className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Breakfast</span>
              </div>
              <p className="text-xs text-gray-300 font-semibold line-clamp-2 mt-1">{menu?.breakfast}</p>
              <span className="text-[9px] text-gray-500 font-semibold mt-auto">TIMINGS: 8:00 AM - 10:30 AM</span>
            </div>

            {/* Lunch */}
            <div className="bg-[#111827] border border-darkBorder p-4 rounded-xl flex flex-col gap-2">
              <div className="flex items-center gap-2 text-emerald-400">
                <Sun className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Lunch</span>
              </div>
              <p className="text-xs text-gray-300 font-semibold line-clamp-2 mt-1">{menu?.lunch}</p>
              <span className="text-[9px] text-gray-500 font-semibold mt-auto">TIMINGS: 12:30 PM - 2:30 PM</span>
            </div>

            {/* Dinner */}
            <div className="bg-[#111827] border border-darkBorder p-4 rounded-xl flex flex-col gap-2">
              <div className="flex items-center gap-2 text-amber-400">
                <Moon className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Dinner</span>
              </div>
              <p className="text-xs text-gray-300 font-semibold line-clamp-2 mt-1">{menu?.dinner}</p>
              <span className="text-[9px] text-gray-500 font-semibold mt-auto">TIMINGS: 8:00 PM - 10:00 PM</span>
            </div>
          </div>
        </div>

        {/* Leave Status card */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Leave Status</h3>
            <p className="text-xs text-gray-400 mt-0.5">Approved leaves exclude you from billing</p>
          </div>
          <div className="mt-4">
            {leave ? (
              <div className="p-3 bg-[#111827] border border-darkBorder rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-400 font-medium">Dates:</span>
                  <span className="font-semibold text-white">
                    {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-400 font-medium">Status:</span>
                  <span className={`font-bold uppercase ${
                    leave.status === 'approved' ? 'text-emerald-400' : leave.status === 'rejected' ? 'text-red-400' : 'text-amber-400'
                  }`}>
                    {leave.status}
                  </span>
                </div>
                {leave.comments && (
                  <p className="text-[10px] text-gray-500 italic pt-1 border-t border-darkBorder">
                    Admin comment: "{leave.comments}"
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">No leave requests filed recently.</p>
            )}
          </div>
          <button
            onClick={() => navigate('/leave-requests')}
            className="mt-6 w-full flex items-center justify-center gap-2 py-2.5 bg-[#1f2937] hover:bg-[#374151] border border-darkBorder text-gray-200 font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            <span>Apply for Leave</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Attendance Stats & Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Attendance counter */}
        <div className="glass-panel p-6 lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-base font-bold text-white">Attendance Summary (This Month)</h3>
            <p className="text-xs text-gray-400">Breakdown of checked-in meals consumed</p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#111827] p-4 rounded-xl border border-darkBorder text-center">
              <span className="text-xs text-gray-400 block font-medium">Breakfast</span>
              <span className="text-2xl font-black text-white mt-1 block">{att?.breakfast || 0}</span>
            </div>
            <div className="bg-[#111827] p-4 rounded-xl border border-darkBorder text-center">
              <span className="text-xs text-gray-400 block font-medium">Lunch</span>
              <span className="text-2xl font-black text-white mt-1 block">{att?.lunch || 0}</span>
            </div>
            <div className="bg-[#111827] p-4 rounded-xl border border-darkBorder text-center">
              <span className="text-xs text-gray-400 block font-medium">Dinner</span>
              <span className="text-2xl font-black text-white mt-1 block">{att?.dinner || 0}</span>
            </div>
            <div className="bg-emerald-950/20 p-4 rounded-xl border border-emerald-900/50 text-center">
              <span className="text-xs text-emerald-400 block font-semibold uppercase tracking-wider">Total Meals</span>
              <span className="text-2xl font-black text-emerald-400 mt-1 block">{att?.totalMealsServed || 0}</span>
            </div>
          </div>
        </div>

        {/* Announcements feed */}
        <div className="glass-panel p-6 space-y-4 flex flex-col">
          <div>
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Announcements</h3>
            <p className="text-xs text-gray-400">Latest notices and bill reminders</p>
          </div>
          <div className="space-y-3 flex-1 overflow-y-auto max-h-48">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <div key={n._id} className="p-3 bg-[#111827] border border-darkBorder/70 rounded-xl space-y-1">
                  <h4 className="text-xs font-bold text-white">{n.title}</h4>
                  <p className="text-[10px] text-gray-400 line-clamp-2">{n.message}</p>
                  <span className="text-[8px] text-gray-500 block text-right font-medium">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-500 italic">No announcements posted recently.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default StudentDashboard;
