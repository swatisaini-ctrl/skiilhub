import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * LandingPage — Official Portal Gateway
 * Instantly routes authenticated users to their designated role dashboard,
 * or directs visitors directly to the official unified login portal.
 */
export const LandingPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;

    if (user) {
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (user.role === 'faculty') {
        navigate('/faculty/dashboard', { replace: true });
      } else {
        navigate('/student/dashboard', { replace: true });
      }
    } else {
      navigate('/login', { replace: true });
    }
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center">
      <div className="text-center text-slate-500 text-xs">
        Loading Satyug Darshan Institute of Engineering & Technology LMS...
      </div>
    </div>
  );
};

export default LandingPage;
