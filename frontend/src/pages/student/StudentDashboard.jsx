import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import {
  BookOpen,
  FileText,
  Award,
  Megaphone,
  ArrowRight,
  GraduationCap,
  User,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [subRes, submissRes, annRes] = await Promise.all([
          api.get('/subjects').catch(() => ({ subjects: [] })),
          api.get('/submissions/my').catch(() => ({ submissions: [] })),
          api.get('/announcements').catch(() => ({ announcements: [] })),
        ]);

        if (subRes.success) setSubjects(subRes.subjects || []);
        if (submissRes.success) setMySubmissions(submissRes.submissions || []);
        if (annRes.success) setAnnouncements(annRes.announcements || []);
      } catch (err) {
        console.warn('Dashboard data fetch error:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalSubjects = subjects.length;
  const submittedCount = mySubmissions.length;
  const gradedCount = mySubmissions.filter((s) => s.status === 'graded').length;

  return (
    <div className="space-y-6">
      {/* Official Header & Student Profile Details */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Student Portal
            </span>
            <span className="text-slate-300">&bull;</span>
            <span className="text-xs text-slate-500 font-medium">Academic Session 2025–26</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Welcome, {user?.name || 'Student'}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1.5">
            <span className="font-semibold text-slate-800">
              {user?.department?.name || user?.department?.code || 'Department of Computer Science & Engineering'}
            </span>
            <span className="text-slate-300">&bull;</span>
            <span>
              {user?.semester ? `Semester ${user.semester.number || user.semester.name}` : 'Semester 1'}
            </span>
            {user?.rollNumber && (
              <>
                <span className="text-slate-300">&bull;</span>
                <span className="font-mono font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                  Roll: {user.rollNumber}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/student/subjects"
            className="px-4 py-2 bg-blue-900 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
          >
            <BookOpen className="w-4 h-4" />
            <span>My Subjects</span>
          </Link>
          <Link
            to="/student/assignments"
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 border border-slate-200"
          >
            <FileText className="w-4 h-4" />
            <span>Assignments</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Enrolled Subjects</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{totalSubjects}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Current semester courses</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Submissions</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{submittedCount}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Completed assignments</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Graded Tasks</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{gradedCount}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Evaluated by faculty</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Campus Notices</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{announcements.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Active official circulars</span>
        </div>
      </div>

      {/* Main Content Grid: My Subjects & Campus Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: My Subjects */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-900" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                My Subjects
              </h2>
            </div>
            <Link
              to="/student/subjects"
              className="text-xs font-bold text-blue-900 hover:text-blue-700 flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400 text-xs bg-white rounded-xl border border-slate-200">
              Loading enrolled subjects...
            </div>
          ) : subjects.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No subjects registered"
              description="No subjects have been allocated to your department and semester yet."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {subjects.map((subj) => (
                <div
                  key={subj._id}
                  className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-900 border border-blue-200/80 font-mono">
                        {subj.code}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        {subj.credits || 3} Credits
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm line-clamp-1">
                      {subj.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {subj.description || 'Study materials, lecture videos, and coursework.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="text-[11px] text-slate-500 flex items-center gap-1.5 truncate mr-2">
                      <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{subj.faculty?.name || 'Faculty Member'}</span>
                    </div>

                    <Link
                      to={`/student/subjects/${subj._id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-slate-900 text-white text-xs font-bold transition-colors shrink-0"
                    >
                      <span>Classroom</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Campus Notices */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Campus Notices
              </h2>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3">
            {announcements.length === 0 ? (
              <EmptyState
                icon={Megaphone}
                title="No current notices"
                description="No campus announcements have been posted."
              />
            ) : (
              announcements.slice(0, 4).map((ann) => (
                <div
                  key={ann._id}
                  className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <StatusBadge status={ann.priority} type="priority" />
                    <span className="text-[10px] text-slate-500 font-medium">
                      {ann.publishedDate || new Date(ann.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 leading-snug">{ann.title}</h4>
                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {ann.content}
                  </p>
                  {ann.attachmentUrl && (
                    <div className="pt-1">
                      <a
                        href={ann.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-900 hover:text-blue-700 hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Official Notice (PDF)</span>
                      </a>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
