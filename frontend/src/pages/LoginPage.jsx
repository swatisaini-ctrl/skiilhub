import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import sdietLogo from '../assets/sdiet-logo.jpg';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectUser = (role) => {
    if (location.state?.from?.pathname) {
      navigate(location.state.from.pathname, { replace: true });
      return;
    }
    if (role === 'admin') navigate('/admin/dashboard', { replace: true });
    else if (role === 'faculty') navigate('/faculty/dashboard', { replace: true });
    else navigate('/student/dashboard', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both your college email and password.');
      return;
    }

    try {
      setSubmitting(true);
      const user = await login(email.trim(), password);
      redirectUser(user.role);
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please verify your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      {/* Official College Portal Card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-[0_10px_35px_rgba(15,23,42,0.08)] border border-slate-200/90 p-8 sm:p-10">
        {/* Official College Logo and Branding */}
        <div className="text-center mb-7">
          <div className="inline-block p-1 bg-white rounded-xl mb-3">
            <img
              src={sdietLogo}
              alt="Satyug Darshan Institute of Engineering & Technology"
              className="h-20 w-auto max-w-[200px] mx-auto object-contain"
            />
          </div>
          <h1 className="text-lg font-black text-slate-900 tracking-tight leading-snug">
            Satyug Darshan Institute of Engineering & Technology
          </h1>
          <div className="flex items-center justify-center gap-1.5 mt-1.5">
            <span className="text-sm font-extrabold text-blue-900 tracking-wide">SKILLHUB</span>
            <span className="text-slate-400 text-xs">&bull;</span>
            <span className="text-xs font-semibold text-slate-600">Learning Management System</span>
          </div>
          <div className="mt-3 inline-block px-3 py-1 bg-slate-100 border border-slate-200/80 rounded-full text-[11px] font-semibold text-slate-600">
            Official Portal &bull; Students &bull; Faculty &bull; Admin
          </div>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200/80 rounded-xl flex items-start gap-2.5 text-xs text-rose-700 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span className="leading-relaxed font-medium">{error}</span>
          </div>
        )}

        {/* Unified Official Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              College Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@sdiet.ac.in"
                required
                autoComplete="email"
                disabled={submitting}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 transition-all font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                disabled={submitting}
                className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 transition-all font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors p-0.5 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              id="login-submit-btn"
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 bg-slate-900 hover:bg-blue-950 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </div>
        </form>

        {/* Student Registration Link */}
        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            New student?{' '}
            <Link
              to="/register"
              className="font-bold text-blue-900 hover:text-blue-700 hover:underline transition-colors"
            >
              Register for Student Portal
            </Link>
          </p>
        </div>
      </div>

      {/* Official University Footer */}
      <footer className="mt-6 text-center text-[11px] text-slate-500">
        <p>&copy; {new Date().getFullYear()} Satyug Darshan Institute of Engineering & Technology.</p>
        <p className="text-slate-400 mt-0.5">SKILLHUB Learning Management System &bull; All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LoginPage;
