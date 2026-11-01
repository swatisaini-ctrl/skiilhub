import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import EmptyState from '../../components/EmptyState.jsx';
import {
  BookOpen,
  FileUp,
  Video,
  CheckSquare,
  Megaphone,
  ArrowRight,
  GraduationCap,
  ChevronRight,
  Plus,
} from 'lucide-react';

export const FacultyDashboard = () => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [materialsCount, setMaterialsCount] = useState(0);
  const [videosCount, setVideosCount] = useState(0);
  const [assignmentsCount, setAssignmentsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFacultyData = async () => {
      try {
        const [subRes, matRes, vidRes, assignRes] = await Promise.all([
          api.get('/subjects').catch(() => ({ subjects: [] })),
          api.get('/materials').catch(() => ({ materials: [] })),
          api.get('/videos').catch(() => ({ videos: [] })),
          api.get('/assignments').catch(() => ({ assignments: [] })),
        ]);

        if (subRes.success) setSubjects(subRes.subjects || []);
        if (matRes.success) setMaterialsCount((matRes.materials || []).length);
        if (vidRes.success) setVideosCount((vidRes.videos || []).length);
        if (assignRes.success) setAssignmentsCount((assignRes.assignments || []).length);
      } catch (err) {
        console.error('Failed to load faculty data:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFacultyData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Official Faculty Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Faculty Portal
            </span>
            <span className="text-slate-300">&bull;</span>
            <span className="text-xs text-slate-500 font-medium">Academic Session 2025–26</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Welcome, Prof. {user?.name || 'Faculty Member'}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1.5">
            <span className="font-semibold text-slate-800">
              {user?.designation || 'Assistant Professor'}
            </span>
            <span className="text-slate-300">&bull;</span>
            <span>
              {user?.department?.name || user?.department?.code || 'Department of Engineering'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/faculty/materials"
            className="px-4 py-2 bg-blue-900 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
          >
            <FileUp className="w-4 h-4" />
            <span>Upload Notes</span>
          </Link>
          <Link
            to="/faculty/assignments"
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 border border-slate-200"
          >
            <CheckSquare className="w-4 h-4" />
            <span>Assignments</span>
          </Link>
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/faculty/subjects"
          className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all block"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">My Subjects</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{subjects.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Allocated teaching courses</span>
        </Link>

        <Link
          to="/faculty/materials"
          className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all block"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Materials</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center">
              <FileUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{materialsCount}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Lecture notes & files</span>
        </Link>

        <Link
          to="/faculty/videos"
          className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all block"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Video Lectures</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-800 flex items-center justify-center">
              <Video className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{videosCount}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Recorded class links</span>
        </Link>

        <Link
          to="/faculty/assignments"
          className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all block"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Assignments</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-800 flex items-center justify-center">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{assignmentsCount}</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Coursework tasks</span>
        </Link>
      </div>

      {/* Allocated Courses Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-900" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              My Subjects
            </h2>
          </div>
          <Link
            to="/faculty/subjects"
            className="text-xs font-bold text-blue-900 hover:text-blue-700 flex items-center gap-1"
          >
            <span>Manage Courses</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400 bg-white rounded-xl border border-slate-200">
            Loading allocated courses...
          </div>
        ) : subjects.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No subjects allocated"
            description="You have not been assigned as an instructor to any subject yet. Please contact the administrator."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((subj) => (
              <div
                key={subj._id}
                className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col justify-between"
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

                  <h3 className="font-bold text-slate-900 text-sm">{subj.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {subj.department?.name || 'Department'} &bull; Semester {subj.semester?.number || 1}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    to="/faculty/materials"
                    className="text-[11px] font-bold text-blue-900 hover:text-blue-700 flex items-center gap-1"
                  >
                    <span>Notes</span>
                  </Link>
                  <span className="text-slate-300">&bull;</span>
                  <Link
                    to="/faculty/videos"
                    className="text-[11px] font-bold text-indigo-900 hover:text-indigo-700 flex items-center gap-1"
                  >
                    <span>Videos</span>
                  </Link>
                  <span className="text-slate-300">&bull;</span>
                  <Link
                    to="/faculty/assignments"
                    className="text-[11px] font-bold text-purple-900 hover:text-purple-700 flex items-center gap-1"
                  >
                    <span>Grading</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FacultyDashboard;
