import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useForm } from 'react-hook-form';
import { Package, PlusCircle, PenTool, Flame, RefreshCcw, History, Settings, Loader } from 'lucide-react';

const Inventory = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const [inventory, setInventory] = useState([]);
  const [recipes, setRecipes] = useState(null);
  const [activeTab, setActiveTab] = useState('stock'); // stock | recipes
  const [loading, setLoading] = useState(true);
  const [stockUpdating, setStockUpdating] = useState(false);
  const [selectedItemLogs, setSelectedItemLogs] = useState(null); // items logs viewer modal

  const { register, handleSubmit, reset } = useForm();
  const { register: regRecipe, handleSubmit: handleRecipeSubmit } = useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invRes, recRes] = await Promise.all([
        api.get('/inventory'),
        api.get('/inventory/recipes'),
      ]);
      setInventory(invRes.data.data);
      setRecipes(recRes.data.data);
    } catch (err) {
      addToast('Failed to load inventory details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [addToast]);

  const onAddStock = async (data) => {
    setStockUpdating(true);
    try {
      // Input is in kg/liters or grams. Let's convert kg/liters to grams for database storage if needed
      let amountGrams = Number(data.quantity);
      if (data.unit === 'kg' || data.unit === 'liters') {
        amountGrams = amountGrams * 1000;
      }

      await api.post('/inventory/add', {
        name: data.name,
        quantity: amountGrams,
        unit: data.unit === 'kg' ? 'grams' : data.unit === 'liters' ? 'liters' : data.unit, // store standard units
        minThreshold: Number(data.minThreshold) * (data.unit === 'kg' || data.unit === 'liters' ? 1000 : 1),
        reason: data.reason,
      });

      addToast('Stock updated successfully!', 'success');
      reset();
      fetchData();
    } catch (err) {
      addToast('Error updating pantry stock.', 'error');
    } finally {
      setStockUpdating(false);
    }
  };

  const handleUpdateRecipes = async (data) => {
    try {
      // Re-map the form flat variables to nested recipe arrays
      const formatted = {
        breakfast: [
          { ingredientName: 'Rice', amountGrams: Number(data.bf_rice) },
          { ingredientName: 'Dal', amountGrams: Number(data.bf_dal) },
          { ingredientName: 'Vegetables', amountGrams: Number(data.bf_veg) },
        ],
        lunch: [
          { ingredientName: 'Rice', amountGrams: Number(data.lu_rice) },
          { ingredientName: 'Dal', amountGrams: Number(data.lu_dal) },
          { ingredientName: 'Vegetables', amountGrams: Number(data.lu_veg) },
        ],
        dinner: [
          { ingredientName: 'Rice', amountGrams: Number(data.di_rice) },
          { ingredientName: 'Dal', amountGrams: Number(data.di_dal) },
          { ingredientName: 'Vegetables', amountGrams: Number(data.di_veg) },
        ],
      };

      await api.put('/inventory/recipes', formatted);
      addToast('Recipe mappings updated successfully!', 'success');
      fetchData();
    } catch (err) {
      addToast('Failed to update recipe mappings.', 'error');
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
            Inventory & Recipes
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Track real-time ingredient levels, log raw pantry deliveries, and configure meal recipes.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex bg-[#111827] border border-darkBorder p-1 rounded-xl shrink-0 h-fit">
          <button
            onClick={() => setActiveTab('stock')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'stock' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            Pantry Stock
          </button>
          <button
            onClick={() => setActiveTab('recipes')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'recipes' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            Recipe Mappings
          </button>
        </div>
      </div>

      {/* Stock Tab Render */}
      {activeTab === 'stock' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Add Stock Form (Left column) */}
          <div className="glass-panel p-6 h-fit space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-emerald-400" />
              Add Stock Entry
            </h3>

            <form onSubmit={handleSubmit(onAddStock)} className="space-y-4">
              {/* Ingredient Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Ingredient Name</label>
                <select
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer"
                  {...register('name', { required: true })}
                >
                  <option value="Rice">Rice</option>
                  <option value="Dal">Dal</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Paneer">Paneer</option>
                  <option value="Cooking Oil">Cooking Oil</option>
                  <option value="Spices">Spices</option>
                </select>
              </div>

              {/* Quantity & Unit */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-300">Quantity</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 50"
                    className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                    {...register('quantity', { required: true })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-300">Unit</label>
                  <select
                    className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer"
                    {...register('unit', { required: true })}
                  >
                    <option value="kg">kg</option>
                    <option value="grams">grams</option>
                    <option value="liters">liters</option>
                    <option value="pieces">pieces</option>
                  </select>
                </div>
              </div>

              {/* Minimum Threshold */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Min Alert Threshold (Kg/Grams/L)</label>
                <input
                  type="number"
                  placeholder="e.g. 15"
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  {...register('minThreshold', { required: true })}
                />
              </div>

              {/* Reason */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Reason / Remark</label>
                <input
                  type="text"
                  placeholder="e.g. Weekly vendor delivery"
                  className="w-full px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  {...register('reason')}
                />
              </div>

              <button
                type="submit"
                disabled={stockUpdating}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Log Stock Entry
              </button>
            </form>
          </div>

          {/* Current Stock levels (Right column) */}
          <div className="glass-panel border border-darkBorder overflow-hidden lg:col-span-2">
            <div className="p-4 border-b border-darkBorder bg-slate-900/50 flex justify-between items-center">
              <h3 className="text-sm font-bold text-white">Current Pantry Stock Levels</h3>
              <button
                onClick={fetchData}
                className="p-1 text-gray-400 hover:text-white hover:rotate-180 transition-all duration-300 cursor-pointer"
              >
                <RefreshCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-darkBorder">
              {inventory.map((item) => {
                // Determine units display: convert grams to kg for display if large
                const isGram = item.unit === 'grams';
                const displayQty = isGram ? (item.quantity / 1000).toFixed(1) : item.quantity;
                const displayUnit = isGram ? 'kg' : item.unit;
                const displayThreshold = isGram ? (item.minThreshold / 1000).toFixed(1) : item.minThreshold;
                const isLow = item.quantity <= item.minThreshold;

                return (
                  <div key={item._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#1a2333]/20 transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-base">{item.name}</span>
                        {isLow && (
                          <span className="px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-900 text-[8px] font-bold uppercase flex items-center gap-0.5 animate-pulse">
                            <Flame className="w-2.5 h-2.5" />
                            Low Stock
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        Min warning limit: <span className="font-semibold text-gray-400">{displayThreshold} {displayUnit}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <span className={`text-xl font-black block ${isLow ? 'text-red-400' : 'text-white'}`}>
                          {displayQty} <span className="text-xs font-semibold">{displayUnit}</span>
                        </span>
                      </div>
                      
                      {/* Audit Log Modal Button */}
                      <button
                        onClick={() => setSelectedItemLogs(item)}
                        className="p-1.5 rounded-lg bg-slate-900 border border-darkBorder hover:bg-slate-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
                        title="View audit logs history"
                      >
                        <History className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* Recipe Mappings Tab Render */}
      {activeTab === 'recipes' && (
        <div className="glass-panel p-6 max-w-4xl border border-darkBorder">
          <div className="mb-6">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-emerald-400" />
              Meal Recipes Configuration
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Configure how many grams of raw materials (Rice, Dal, Veggies) are consumed **per student** for each meal.
            </p>
          </div>

          <form onSubmit={handleRecipeSubmit(handleUpdateRecipes)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Breakfast Config */}
              <div className="space-y-4 p-4 bg-[#111827] border border-darkBorder rounded-xl">
                <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest border-b border-darkBorder pb-2">Breakfast (Per Student)</h4>
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block uppercase">Rice (grams)</label>
                    <input type="number" defaultValue={recipes?.breakfast?.find(i => i.ingredientName === 'Rice')?.amountGrams || 50} className="w-full mt-1 px-3 py-1.5 bg-slate-900 border border-darkBorder rounded-lg text-xs text-white" {...regRecipe('bf_rice')} />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block uppercase">Dal (grams)</label>
                    <input type="number" defaultValue={recipes?.breakfast?.find(i => i.ingredientName === 'Dal')?.amountGrams || 20} className="w-full mt-1 px-3 py-1.5 bg-slate-900 border border-darkBorder rounded-lg text-xs text-white" {...regRecipe('bf_dal')} />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block uppercase">Vegetables (grams)</label>
                    <input type="number" defaultValue={recipes?.breakfast?.find(i => i.ingredientName === 'Vegetables')?.amountGrams || 50} className="w-full mt-1 px-3 py-1.5 bg-slate-900 border border-darkBorder rounded-lg text-xs text-white" {...regRecipe('bf_veg')} />
                  </div>
                </div>
              </div>

              {/* Lunch Config */}
              <div className="space-y-4 p-4 bg-[#111827] border border-darkBorder rounded-xl">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest border-b border-darkBorder pb-2">Lunch (Per Student)</h4>
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block uppercase">Rice (grams)</label>
                    <input type="number" defaultValue={recipes?.lunch?.find(i => i.ingredientName === 'Rice')?.amountGrams || 200} className="w-full mt-1 px-3 py-1.5 bg-slate-900 border border-darkBorder rounded-lg text-xs text-white" {...regRecipe('lu_rice')} />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block uppercase">Dal (grams)</label>
                    <input type="number" defaultValue={recipes?.lunch?.find(i => i.ingredientName === 'Dal')?.amountGrams || 50} className="w-full mt-1 px-3 py-1.5 bg-slate-900 border border-darkBorder rounded-lg text-xs text-white" {...regRecipe('lu_dal')} />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block uppercase">Vegetables (grams)</label>
                    <input type="number" defaultValue={recipes?.lunch?.find(i => i.ingredientName === 'Vegetables')?.amountGrams || 100} className="w-full mt-1 px-3 py-1.5 bg-slate-900 border border-darkBorder rounded-lg text-xs text-white" {...regRecipe('lu_veg')} />
                  </div>
                </div>
              </div>

              {/* Dinner Config */}
              <div className="space-y-4 p-4 bg-[#111827] border border-darkBorder rounded-xl">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest border-b border-darkBorder pb-2">Dinner (Per Student)</h4>
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block uppercase">Rice (grams)</label>
                    <input type="number" defaultValue={recipes?.dinner?.find(i => i.ingredientName === 'Rice')?.amountGrams || 150} className="w-full mt-1 px-3 py-1.5 bg-slate-900 border border-darkBorder rounded-lg text-xs text-white" {...regRecipe('di_rice')} />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block uppercase">Dal (grams)</label>
                    <input type="number" defaultValue={recipes?.dinner?.find(i => i.ingredientName === 'Dal')?.amountGrams || 40} className="w-full mt-1 px-3 py-1.5 bg-slate-900 border border-darkBorder rounded-lg text-xs text-white" {...regRecipe('di_dal')} />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block uppercase">Vegetables (grams)</label>
                    <input type="number" defaultValue={recipes?.dinner?.find(i => i.ingredientName === 'Vegetables')?.amountGrams || 80} className="w-full mt-1 px-3 py-1.5 bg-slate-900 border border-darkBorder rounded-lg text-xs text-white" {...regRecipe('di_veg')} />
                  </div>
                </div>
              </div>
            </div>

            {isAdmin ? (
              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Save Recipe Configs
              </button>
            ) : (
              <p className="text-[10px] text-gray-500 italic">Only administrators can modify recipe mappings.</p>
            )}
          </form>
        </div>
      )}

      {/* Logs Modal Popup */}
      {selectedItemLogs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="glass-panel w-full max-w-lg overflow-hidden border border-darkBorder max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-darkBorder bg-slate-900 flex justify-between items-center">
              <h3 className="text-sm font-bold text-white">Stock Audit Trail: {selectedItemLogs.name}</h3>
              <button onClick={() => setSelectedItemLogs(null)} className="text-gray-400 hover:text-white font-bold">&times;</button>
            </div>
            
            <div className="p-4 overflow-y-auto space-y-3 flex-1">
              {selectedItemLogs.logs && selectedItemLogs.logs.length > 0 ? (
                selectedItemLogs.logs.slice().reverse().map((log, idx) => (
                  <div key={idx} className="p-3 bg-[#111827] border border-darkBorder/70 rounded-xl space-y-1 text-xs">
                    <div className="flex justify-between items-center">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                        log.action === 'add' ? 'bg-emerald-950 text-emerald-400' : log.action === 'consume' ? 'bg-red-950 text-red-400' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {log.action}
                      </span>
                      <span className="text-[10px] text-gray-500">{new Date(log.date).toLocaleString()}</span>
                    </div>
                    <p className="text-sm font-extrabold text-white">
                      {log.amount > 0 ? `+${(log.amount / 1000).toFixed(1)} kg` : `${(log.amount / 1000).toFixed(1)} kg`}
                    </p>
                    <p className="text-gray-400 text-[10px] italic">Reason: "{log.reason || 'N/A'}"</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500 italic text-center p-4">No audit logs registered.</p>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Inventory;
