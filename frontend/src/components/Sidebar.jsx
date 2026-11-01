import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import BrandLogo from './BrandLogo.jsx';
import StatusBadge from './StatusBadge.jsx';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Award,
  Video,
  FileUp,
  CheckSquare,
  Megaphone,
  Building2,
  Calendar,
  Users,
  X,
  ChevronRight,
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.role;

  const studentLinks = [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/subjects', label: 'My Subjects', icon: BookOpen },
    { to: '/student/assignments', label: 'Assignments', icon: FileText },
    { to: '/student/progress', label: 'My Progress', icon: Award },
  ];

  const facultyLinks = [
    { to: '/faculty/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/faculty/subjects', label: 'My Subjects', icon: BookOpen },
    { to: '/faculty/materials', label: 'Materials', icon: FileUp },
    { to: '/faculty/videos', label: 'Video Lectures', icon: Video },
    { to: '/faculty/assignments', label: 'Assignments', icon: CheckSquare },
    { to: '/faculty/announcements', label: 'Announcements', icon: Megaphone },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/departments', label: 'Departments', icon: Building2 },
    { to: '/admin/semesters', label: 'Semesters', icon: Calendar },
    { to: '/admin/subjects', label: 'Subjects', icon: BookOpen },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  ];

  let links = studentLinks;
  if (role === 'faculty') links = facultyLinks;
  if (role === 'admin') links = adminLinks;

  const navClass = ({ isActive }) =>
    `group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
      isActive
        ? 'bg-blue-600 text-white shadow-xs'
        : 'text-slate-300 hover:text-white hover:bg-white/5'
    }`;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Header Branding */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <BrandLogo size="sm" variant="light" showSubtitle={false} />
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white lg:hidden cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Profile Card */}
          <div className="p-3 mx-3 my-3 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Logged In
              </span>
              <StatusBadge status={role} type="role" />
            </div>
            <div className="font-bold text-xs truncate text-white">{user.name}</div>
            <div className="text-[11px] text-slate-300 truncate mt-0.5">
              {user.department?.name || user.department?.code || (user.role === 'admin' ? 'Administration' : 'SDIET Campus')}
            </div>
            {user.semester && (
              <div className="text-[10px] text-teal-300 font-medium mt-0.5">
                Semester {user.semester.number || user.semester.name}
              </div>
            )}
            {user.rollNumber && (
              <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                Roll: {user.rollNumber}
              </div>
            )}
          </div>

          {/* Nav Label */}
          <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Navigation
          </div>

          {/* Navigation Links */}
          <nav className="px-2.5 space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => onClose && onClose()}
                  className={navClass}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-105" />
                    <span className="truncate">{link.label}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 opacity-40 group-hover:opacity-80 transition-opacity" />
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Official Footer Note */}
        <div className="p-3.5 border-t border-slate-800 bg-slate-950/40">
          <div className="text-slate-400 text-center">
            <p className="font-bold text-[11px] text-slate-300">SDIET SKILLHUB</p>
            <p className="text-[10px] text-slate-500">Satyug Darshan Institute of Engg. & Tech.</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
