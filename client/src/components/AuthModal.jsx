import React, { useState, useContext } from 'react';
import { Mail, Lock, User } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import Modal from './Modal';
import { useAuthActions } from '../hooks/api';

const AuthModal = ({ isOpen, onClose, initialMode = 'login' }) => {
  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const { login } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  const { authAction, loading } = useAuthActions();

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors = {};

    if (mode === 'signup') {
      if (!fullName.trim()) {
        newErrors.fullName = 'Full Name is required';
      } else if (fullName.trim().length < 3) {
        newErrors.fullName = 'Name must be at least 3 characters';
      }
    }

    if (!email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!validateForm()) {
      return;
    }

    const payload = mode === 'login' 
      ? { email, password } 
      : { fullName, email, password };

    try {
      const data = await authAction(mode, payload);

      login(data);
      showToast(
        mode === 'login' ? 'Logged in successfully!' : 'Account registered successfully!',
        'success',
        {
          onClose: () => {
            onClose();
            // Reset form
            setFullName('');
            setEmail('');
            setPassword('');
            setErrors({});
            // Redirect/reload page
            window.location.href = '/';
          }
        }
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setErrors({});
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <div className="flex border-b border-slate-100 mb-6 -mt-4">
        <button
          onClick={() => switchMode('login')}
          className={`flex-1 py-3 text-center font-bold text-sm border-b-2 transition-all cursor-pointer ${mode === 'login' ? 'text-primary border-primary' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
        >
          Login
        </button>
        <button
          onClick={() => switchMode('signup')}
          className={`flex-1 py-3 text-center font-bold text-sm border-b-2 transition-all cursor-pointer ${mode === 'signup' ? 'text-primary border-primary' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
        >
          Sign Up
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {mode === 'signup' && (
          <div className="flex flex-col gap-1.5 animate-none">
            <label className="font-semibold text-xs text-slate-500">Full Name</label>
            <div className="relative">
              <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Full Name"
                className={`w-full py-2.5 pl-10 pr-4 border rounded-2xl text-sm focus:ring-3 transition-all text-slate-800 outline-hidden bg-white ${
                  errors.fullName ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15' : 'border-slate-200 focus:border-primary-light focus:ring-purple-500/15'
                }`}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors(prev => ({ ...prev, fullName: null }));
                }}
              />
            </div>
            {errors.fullName && (
              <span className="text-[10px] text-red-500 font-semibold ml-1 mt-0.5">{errors.fullName}</span>
            )}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-xs text-slate-500">Email Address</label>
          <div className="relative">
            <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              placeholder="email@example.com"
              className={`w-full py-2.5 pl-10 pr-4 border rounded-2xl text-sm focus:ring-3 transition-all text-slate-800 outline-hidden bg-white ${
                errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15' : 'border-slate-200 focus:border-primary-light focus:ring-purple-500/15'
              }`}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors(prev => ({ ...prev, email: null }));
              }}
            />
          </div>
          {errors.email && (
            <span className="text-[10px] text-red-500 font-semibold ml-1 mt-0.5">{errors.email}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-xs text-slate-500">Password</label>
          <div className="relative">
            <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              placeholder="••••••••"
              className={`w-full py-2.5 pl-10 pr-4 border rounded-2xl text-sm focus:ring-3 transition-all text-slate-800 outline-hidden bg-white ${
                errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15' : 'border-slate-200 focus:border-primary-light focus:ring-purple-500/15'
              }`}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors(prev => ({ ...prev, password: null }));
              }}
            />
          </div>
          {errors.password && (
            <span className="text-[10px] text-red-500 font-semibold ml-1 mt-0.5">{errors.password}</span>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 mt-2 text-white font-bold rounded-2xl transition-all shadow-lg bg-gradient-to-r from-purple-600 to-indigo-600 shadow-purple-500/20 hover:scale-[1.02] hover:shadow-xl hover:shadow-purple-500/35 active:scale-100 disabled:opacity-50 cursor-pointer flex items-center justify-center"
        >
          {loading ? 'Authenticating...' : mode === 'login' ? 'Login' : 'Create Account'}
        </button>
      </form>
    </Modal>
  );
};

export default AuthModal;
