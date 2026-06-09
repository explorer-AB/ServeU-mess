import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Utensils, Coffee, Sun, Moon, Loader } from 'lucide-react';

const MenuView = () => {
  const { addToast } = useToast();
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await api.get('/admin/menu');
        setMenus(res.data.data);
      } catch (err) {
        addToast('Failed to load mess menu.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [addToast]);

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
          Weekly Mess Menu
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Browse daily Breakfast, Lunch, and Dinner courses scheduled for the current week.
        </p>
      </div>

      {/* Menu Cards List */}
      <div className="space-y-6">
        {days.map((day) => {
          const item = menus.find((m) => m.dayOfWeek === day) || {
            breakfast: 'Poha, Sprouts, Milk',
            lunch: 'Rice, Dal Tadka, Veggies, Chapati',
            dinner: 'Jeera Rice, Dal Fry, Roti, Salad',
          };

          return (
            <div key={day} className="glass-panel p-6 border border-darkBorder hover:border-[#1e293b]/75 transition-colors">
              <h3 className="text-base font-bold text-emerald-400 border-b border-darkBorder pb-2 mb-4 uppercase tracking-wider">
                {day}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Breakfast */}
                <div className="flex gap-3 items-start">
                  <div className="p-2 rounded-lg bg-blue-950/40 text-blue-400 border border-blue-900 shrink-0">
                    <Coffee className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Breakfast</span>
                    <p className="text-sm font-semibold text-white mt-1">{item.breakfast}</p>
                  </div>
                </div>

                {/* Lunch */}
                <div className="flex gap-3 items-start border-t md:border-t-0 md:border-l border-darkBorder pt-4 md:pt-0 md:pl-6">
                  <div className="p-2 rounded-lg bg-emerald-950/40 text-emerald-400 border border-emerald-900 shrink-0">
                    <Sun className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Lunch</span>
                    <p className="text-sm font-semibold text-white mt-1">{item.lunch}</p>
                  </div>
                </div>

                {/* Dinner */}
                <div className="flex gap-3 items-start border-t md:border-t-0 md:border-l border-darkBorder pt-4 md:pt-0 md:pl-6">
                  <div className="p-2 rounded-lg bg-amber-950/40 text-amber-400 border border-amber-900 shrink-0">
                    <Moon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Dinner</span>
                    <p className="text-sm font-semibold text-white mt-1">{item.dinner}</p>
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MenuView;
