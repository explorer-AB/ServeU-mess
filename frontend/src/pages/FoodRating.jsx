import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Star, Coffee, Sun, Moon, Loader } from 'lucide-react';

const FoodRating = () => {
  const { addToast } = useToast();
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  const onSubmitRating = async (data) => {
    setSubmitting(true);
    try {
      await api.post('/ratings', {
        dateString: new Date().toISOString().split('T')[0],
        mealType: data.mealType,
        rating: Number(rating),
        comments: data.comments,
      });
      addToast('Thank you for rating today\'s food!', 'success');
      reset();
      setRating(5);
    } catch (err) {
      addToast(err.response?.data?.message || 'Error submitting food rating.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
          Rate Today's Food
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Provide your feedback on today's meals. Your ratings help optimize menus and reduce waste.
        </p>
      </div>

      <div className="glass-panel p-6 max-w-xl border border-darkBorder">
        <h3 className="text-base font-bold text-white mb-4">Submit Food Rating</h3>
        
        <form onSubmit={handleSubmit(onSubmitRating)} className="space-y-6">
          {/* Meal Type Select */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-300 uppercase">Meal Type</label>
            <div className="grid grid-cols-3 gap-4 mt-2">
              <label className="flex items-center justify-center gap-2 p-3 bg-[#111827] border border-darkBorder hover:border-slate-700 rounded-xl cursor-pointer text-xs font-semibold text-white">
                <input type="radio" value="breakfast" defaultChecked {...register('mealType')} className="accent-emerald-500" />
                <Coffee className="w-4 h-4 text-blue-400" />
                <span>Breakfast</span>
              </label>
              <label className="flex items-center justify-center gap-2 p-3 bg-[#111827] border border-darkBorder hover:border-slate-700 rounded-xl cursor-pointer text-xs font-semibold text-white">
                <input type="radio" value="lunch" {...register('mealType')} className="accent-emerald-500" />
                <Sun className="w-4 h-4 text-emerald-400" />
                <span>Lunch</span>
              </label>
              <label className="flex items-center justify-center gap-2 p-3 bg-[#111827] border border-darkBorder hover:border-slate-700 rounded-xl cursor-pointer text-xs font-semibold text-white">
                <input type="radio" value="dinner" {...register('mealType')} className="accent-emerald-500" />
                <Moon className="w-4 h-4 text-amber-400" />
                <span>Dinner</span>
              </label>
            </div>
          </div>

          {/* Stars Rating Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-300 uppercase block">Rating Scale (1 - 5 Stars)</label>
            <div className="flex gap-2.5 mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 transition-transform hover:scale-110 cursor-pointer"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600 stroke-darkBorder'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Review Comments */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-300 uppercase">Comments / Review (Optional)</label>
            <textarea
              placeholder="Tell us what you liked or how we can improve the flavor/freshness..."
              rows={4}
              className="w-full mt-2 px-3 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
              {...register('comments')}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            {submitting ? (
              <Loader className="w-4 h-4 animate-spin mx-auto" />
            ) : (
              <span>Submit Rating</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FoodRating;
