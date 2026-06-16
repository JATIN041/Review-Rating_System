import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Star, LogOut } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import AuthModal from './AuthModal';
import { getInitials } from '../utils/string';

const Header = ({ searchVal, onSearchChange }) => {
  const { user, logout } = useContext(AuthContext);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('login');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate('/');
  };

  const openAuth = (mode) => {
    setModalMode(mode);
    setModalOpen(true);
  };

  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-xs">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Logo (Left Side) */}
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-purple-600 text-white rounded-full w-9 h-9 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Star size={20} fill="#fff" />
          </div>
          <span className="text-xl font-semibold tracking-tight text-slate-900">
            Review<span className="text-purple-600 font-semibold">&</span><span className="font-extrabold">RATE</span>
          </span>
        </Link>

        {/* Right-Aligned Group (Search + Auth) */}
        <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-6">
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="w-full sm:w-80 relative">
            <input
              type="text"
              placeholder="Search..."
              value={searchVal || ''}
              onChange={(e) => {
                if (onSearchChange) onSearchChange(e.target.value);
                if (window.location.pathname !== '/') {
                  navigate('/');
                }
              }}
              className="w-full py-2.5 pl-4 pr-10 border border-slate-200 rounded-lg text-sm focus:border-purple-500 focus:bg-white focus:ring-3 focus:ring-purple-500/15 transition-all text-slate-800 outline-hidden bg-white"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-purple-600 hover:text-purple-800 flex items-center">
              <Search size={18} />
            </button>
          </form>

          {/* Auth Buttons */}
          <div className="flex items-center gap-4 shrink-0">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-extrabold text-xs border border-purple-200 shrink-0 select-none">
                    {getInitials(user.fullName)}
                  </div>
                  <span className="font-semibold text-sm text-slate-600 hidden sm:inline whitespace-nowrap">
                    {user.fullName}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="bg-transparent border border-slate-200 text-slate-600 hover:border-purple-600 hover:text-purple-600 hover:bg-purple-50/50 py-1.5 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => openAuth('signup')}
                  className="cursor-pointer font-bold text-sm text-slate-600 hover:text-purple-600 px-3 py-2 transition-colors"
                >
                  SignUp
                </button>
                <button
                  onClick={() => openAuth('login')}
                  className="cursor-pointer font-bold text-sm text-slate-600 hover:text-purple-600 px-3 py-2 transition-colors"
                >
                  Login
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialMode={modalMode}
      />
    </header>
  );
};

export default Header;
