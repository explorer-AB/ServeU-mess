import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Utensils, ShieldAlert, Loader } from 'lucide-react';

const Login = () => {
  const { login, loading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const user = await login(data.email, data.password);
      addToast(`Logged in successfully as ${user.name}!`, 'success');
      navigate('/dashboard');
    } catch (err) {
      addToast(err.message || 'Authentication failed.', 'error');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-darkBg relative overflow-hidden">
      {/* Abstract Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-emerald-950 rounded-full blur-[120px] opacity-40 animate-pulse-glow" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary-950 rounded-full blur-[120px] opacity-30 animate-pulse-glow" />

      {/* Main Container */}
      <div className="w-full max-w-md p-8 glass-panel border border-darkBorder relative z-10 mx-4 shadow-2xl">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-emerald-500 rounded-2xl text-darkBg mb-3 shadow-lg transform transition-transform duration-300 hover:rotate-12">
            <Utensils className="w-8 h-8 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold tracking-wide text-white text-center">
            ServeU <span className="text-primary-500 font-extrabold text-gradient">AI</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1.5 text-center font-medium">
            AI-Powered Smart Mess Management & Food Waste Reduction
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Email input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              placeholder="e.g. admin@serveu.com"
              className={`w-full px-4 py-3 bg-[#111827] border rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all ${
                errors.email ? 'border-red-500 focus:ring-red-500' : 'border-darkBorder'
              }`}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
            />
            {errors.email && (
              <p className="flex items-center gap-1 text-xs text-red-400 font-semibold mt-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                Password
              </label>
            </div>
            <input
              type="password"
              placeholder="••••••••"
              className={`w-full px-4 py-3 bg-[#111827] border rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all ${
                errors.password ? 'border-red-500 focus:ring-red-500' : 'border-darkBorder'
              }`}
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters',
                },
              })}
            />
            {errors.password && (
              <p className="flex items-center gap-1 text-xs text-red-400 font-semibold mt-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:opacity-50 text-white font-bold rounded-xl transition-all duration-200 shadow-lg hover:shadow-emerald-900/50 hover:translate-y-[-1px] active:translate-y-[0px] cursor-pointer"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Demo Credentials Footer */}
        <div className="mt-8 pt-6 border-t border-darkBorder/50 text-center">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-2">
            Demo Credentials
          </p>
          <div className="grid grid-cols-3 gap-2 text-[10px] text-gray-400 font-medium">
            <div className="bg-[#111827] p-2 rounded-lg border border-darkBorder/30">
              <span className="text-primary-400 font-bold block">Admin</span>
              admin@serveu.com
            </div>
            <div className="bg-[#111827] p-2 rounded-lg border border-darkBorder/30">
              <span className="text-primary-400 font-bold block">Staff</span>
              staff@serveu.com
            </div>
            <div className="bg-[#111827] p-2 rounded-lg border border-darkBorder/30">
              <span className="text-primary-400 font-bold block">Student</span>
              student1@serveu.com
            </div>
          </div>
          <p className="text-[9px] text-gray-500 mt-2">Password: <span className="font-semibold text-gray-400">password123</span></p>
        </div>

      </div>
    </div>
  );
};

export default Login;
