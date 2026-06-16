import React, { createContext, useCallback } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const showToast = useCallback((message, type = 'success', options = {}) => {
    // Map custom type to react-toastify method (success, error, info)
    const toastMethod = typeof toast[type] === 'function' ? type : 'info';
    toast[toastMethod](message, {
      position: "top-right",
      autoClose: 2000, // 2 seconds
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "colored", // Use styled theme
      ...options,
    });
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer style={{ zIndex: 99999 }} />
    </ToastContext.Provider>
  );
};

