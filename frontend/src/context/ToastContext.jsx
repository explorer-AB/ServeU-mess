const ToastContext = createContext(null);

import React, { createContext, useState, useContext, useCallback } from 'react';

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prevToasts) => [...prevToasts, { id, message, type }]);

    setTimeout(() => {
      setToasts((prevToasts) => prevToasts.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prevToasts) => prevToasts.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      
      {/* Toast Render container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            onClick={() => removeToast(toast.id)}
            className={`flex items-center justify-between p-4 rounded-xl shadow-lg border cursor-pointer transform transition-all duration-300 translate-y-0 scale-100 hover:scale-102 ${
              toast.type === 'success'
                ? 'bg-emerald-950 border-emerald-500 text-emerald-100'
                : toast.type === 'error'
                ? 'bg-red-950 border-red-500 text-red-100'
                : 'bg-slate-900 border-slate-700 text-slate-100'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === 'success' && (
                <span className="text-emerald-400 font-bold">✓</span>
              )}
              {toast.type === 'error' && (
                <span className="text-red-400 font-bold">✗</span>
              )}
              {toast.type === 'info' && (
                <span className="text-blue-400 font-bold">i</span>
              )}
              <p className="text-sm font-medium">{toast.message}</p>
            </div>
            <button className="text-xs text-gray-400 hover:text-white ml-4">&times;</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
