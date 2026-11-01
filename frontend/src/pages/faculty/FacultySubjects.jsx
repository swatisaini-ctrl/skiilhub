import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';
import PageHeader from '../../components/PageHeader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import {
  BookOpen,
  FileUp,
  Video,
  CheckSquare,
  Award,
  Loader2,
  ArrowRight,
  Building2,
  Calendar,
  ChevronRight,
} from 'lucide-react';

export const FacultySubjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await api.get('/subjects');
        if (res.success) setSubjects(res.subjects || []);
      } catch (err) {
        console.error('Failed to load subjects:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSubjects();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Course Management"
        title="My Allocated Subjects"
        subtitle="Manage lecture notes, video classes, and student assignments for your active courses."
      />

      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-3 bg-white rounded-3xl border border-slate-200/80">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <p className="text-xs text-slate-500 font-medium">Loading your course allocations...</p>
        </div>
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses currently assigned"
          description="Your department administrator has not assigned courses to your account yet for this semester. Please check with your HOD."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {subjects.map((subj) => (
            <div
              key={subj._id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/70 tracking-wider uppercase font-mono">
                    {subj.code}
                  </span>
                  <span className="text-xs text-slate-500 font-medium bg-slate-100 px-2 py-0.5 rounded-md">
                    {subj.department?.code} &bull; {subj.semester?.name}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                  {subj.name}
                </h3>

                <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                  {subj.description || 'Manage lecture notes, stream video classes, and assign homework.'}
                </p>

                {subj.syllabus && (
                  <div className="mt-3 p-3 bg-slate-50 border border-slate-100 rounded-xl text-[11px] text-slate-600 line-clamp-2">
                    <span className="font-bold text-slate-800">Syllabus Overview:</span> {subj.syllabus}
                  </div>
                )}
              </div>

              {/* Quick Action Shortcuts */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <Link
                  to="/faculty/materials"
                  className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  <span>Notes</span>
                </Link>
                <Link
                  to="/faculty/videos"
                  className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Videos</span>
                </Link>
                <Link
                  to="/faculty/assignments"
                  className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Homework</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FacultySubjects;
