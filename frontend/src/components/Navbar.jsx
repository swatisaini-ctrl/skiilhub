import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import BrandLogo from './BrandLogo.jsx';
import StatusBadge from './StatusBadge.jsx';
import { LogOut, Menu, User, CalendarDays } from 'lucide-react';

export const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs lg:pl-64">
      <div className="px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between">
        {/* Left Side: Mobile Menu & Mobile Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 lg:hidden transition-colors cursor-pointer"
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="lg:hidden">
            <Link to="/">
              <BrandLogo size="sm" showSubtitle={false} />
            </Link>
          </div>

          {/* Desktop Term Indicator */}
          <div className="hidden lg:flex items-center gap-2 text-xs text-slate-600 font-medium">
            <CalendarDays className="w-4 h-4 text-blue-900" />
            <span className="font-semibold text-slate-800">Academic Session 2025–2026</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[11px] text-emerald-700 font-bold uppercase tracking-wider">Active Term</span>
          </div>
        </div>

        {/* Right Side: User Profile & Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-slate-900 leading-tight">
                  {user.name}
                </div>
                <div className="flex items-center justify-end gap-1.5 mt-0.5">
                  <StatusBadge status={user.role} type="role" />
                  {user.rollNumber && (
                    <span className="text-[10px] text-slate-500 font-mono tracking-tight font-medium">
                      {user.rollNumber}
                    </span>
                  )}
                </div>
              </div>

              {/* Avatar Pill */}
              <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs ring-1 ring-slate-200 shadow-2xs">
                {user.name ? user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
              </div>

              {/* Sign Out Button */}
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-3.5 py-1.5 rounded-xl bg-blue-900 hover:bg-slate-900 text-white text-xs font-bold shadow-xs transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
