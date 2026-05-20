'use client';
import { createContext, useContext } from 'react';
import { Toaster, toast } from 'react-hot-toast';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const showToast = {
    success: (msg) => toast.success(msg),
    error: (msg) => toast.error(msg),
    info: (msg) => toast(msg),
    loading: (msg) => toast.loading(msg)
  };

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#333',
            color: '#fff',
            fontFamily: 'Inter, sans-serif'
          },
          success: { theme: { primary: '#0D9488' } },
          error: { theme: { primary: '#EF4444' } }
        }}
      />
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
