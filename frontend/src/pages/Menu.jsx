import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useForm } from 'react-hook-form';
import { Calendar, PenTool, Loader } from 'lucide-react';

const Menu = () => {
  const { addToast } = useToast();
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [updating, setUpdating] = useState(false);

  const { register, handleSubmit, setValue } = useForm();

  const fetchMenu = async () => {
    try {
      const res = await api.get('/admin/menu');
      setMenus(res.data.data);
      // Populate form for Monday by default
      const monday = res.data.data.find((m) => m.dayOfWeek === 'Monday');
      if (monday) {
        setValue('breakfast', monday.breakfast);
        setValue('lunch', monday.lunch);
        setValue('dinner', monday.dinner);
      }
    } catch (err) {
      addToast('Error fetching menu details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, [addToast]);

  const handleDayChange = (day) => {
    setSelectedDay(day);
    const item = menus.find((m) => m.dayOfWeek === day);
    setValue('breakfast', item?.breakfast || '');
    setValue('lunch', item?.lunch || '');
    setValue('dinner', item?.dinner || '');
  };

  const onSubmitMenu = async (data) => {
    setUpdating(true);
    try {
      await api.put(`/admin/menu/${selectedDay}`, data);
      addToast(`Menu for ${selectedDay} updated successfully!`, 'success');
      fetchMenu();
    } catch (err) {
      addToast('Failed to update menu.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
          Menu Planner
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Plan the breakfast, lunch, and dinner courses for all days of the week.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Days Select list */}
        <div className="glass-panel p-4 h-fit space-y-2">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2 mb-2">Days of the Week</h3>
          <div className="flex flex-col gap-1">
            {days.map((day) => (
              <button
                key={day}
                onClick={() => handleDayChange(day)}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  selectedDay === day
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-gray-400 hover:bg-slate-900 hover:text-white'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        {/* Edit Form */}
        <div className="glass-panel p-6 lg:col-span-2 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <PenTool className="w-5 h-5 text-emerald-400" />
            Edit Course: {selectedDay}
          </h3>

          <form onSubmit={handleSubmit(onSubmitMenu)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300 uppercase">Breakfast Menu</label>
              <textarea
                rows={2}
                className="w-full mt-1 px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                {...register('breakfast', { required: true })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300 uppercase">Lunch Menu</label>
              <textarea
                rows={2}
                className="w-full mt-1 px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                {...register('lunch', { required: true })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300 uppercase">Dinner Menu</label>
              <textarea
                rows={2}
                className="w-full mt-1 px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                {...register('dinner', { required: true })}
              />
            </div>

            <button
              type="submit"
              disabled={updating}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Update {selectedDay} Menu
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default Menu;
