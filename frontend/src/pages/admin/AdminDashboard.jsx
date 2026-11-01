import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import {
  Users,
  GraduationCap,
  Building2,
  Calendar,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Megaphone,
} from 'lucide-react';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    students: 0,
    faculty: 0,
    departments: 0,
    subjects: 0,
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const [usersRes, deptsRes, subjectsRes] = await Promise.all([
          api.get('/users').catch(() => ({ users: [] })),
          api.get('/departments').catch(() => ({ departments: [] })),
          api.get('/subjects').catch(() => ({ subjects: [] })),
        ]);

        const allUsers = usersRes.users || [];
        const studentCount = allUsers.filter((u) => u.role === 'student').length;
        const facultyCount = allUsers.filter((u) => u.role === 'faculty').length;

        setStats({
          students: studentCount,
          faculty: facultyCount,
          departments: (deptsRes.departments || []).length,
          subjects: (subjectsRes.subjects || []).length,
        });

        setRecentUsers(allUsers.slice(0, 6));
      } catch (err) {
        console.error('Failed to load admin stats:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  return (
    <div className="space-y-6">
      {/* Official Admin Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Administrative Console
            </span>
            <span className="text-slate-300">&bull;</span>
            <span className="text-xs text-slate-500 font-medium">Satyug Darshan Institute of Engg. & Tech.</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Institutional Administration
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Governance of departments, academic semesters, curricular subjects, user accounts, and campus circulars.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/admin/departments"
            className="px-4 py-2 bg-blue-900 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Building2 className="w-4 h-4" />
            <span>Departments</span>
          </Link>
          <Link
            to="/admin/users"
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 border border-slate-200"
          >
            <Users className="w-4 h-4" />
            <span>User Directory</span>
          </Link>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/admin/users"
          className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all block"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Students</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{stats.students}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Enrolled student profiles</span>
        </Link>

        <Link
          to="/admin/users"
          className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all block"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Faculty</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-800 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{stats.faculty}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Teaching instructors</span>
        </Link>

        <Link
          to="/admin/departments"
          className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all block"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Departments</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{stats.departments}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Academic branches</span>
        </Link>

        <Link
          to="/admin/subjects"
          className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all block"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Subjects</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-800 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{stats.subjects}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Curricular course codes</span>
        </Link>
      </div>

      {/* Directory Snapshot & Quick Management Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-900" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Recent User Accounts
              </h2>
            </div>
            <Link
              to="/admin/users"
              className="text-xs font-bold text-blue-900 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View All Users</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading directory...</div>
            ) : recentUsers.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No users found in database.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentUsers.map((u) => (
                  <div
                    key={u._id}
                    className="p-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs border border-slate-200">
                        {u.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{u.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{u.email}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <StatusBadge status={u.role} type="role" />
                      <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Administration Navigation Shortcuts */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-900" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Administration Modules
            </h2>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-2">
            <Link
              to="/admin/departments"
              className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/60 transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-teal-700" />
                <span className="text-xs font-bold text-slate-800 group-hover:text-blue-900">Departments</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-900" />
            </Link>

            <Link
              to="/admin/semesters"
              className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/60 transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-amber-700" />
                <span className="text-xs font-bold text-slate-800 group-hover:text-blue-900">Semesters</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-900" />
            </Link>

            <Link
              to="/admin/subjects"
              className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/60 transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-blue-700" />
                <span className="text-xs font-bold text-slate-800 group-hover:text-blue-900">Subjects Catalog</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-900" />
            </Link>

            <Link
              to="/admin/announcements"
              className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/60 transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <Megaphone className="w-4 h-4 text-rose-700" />
                <span className="text-xs font-bold text-slate-800 group-hover:text-blue-900">Announcements</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-900" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
