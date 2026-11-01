import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';
import PageHeader from '../../components/PageHeader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import {
  BookOpen,
  User,
  ArrowRight,
  Award,
  Loader2,
  Search,
  Building2,
  Calendar,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export const StudentSubjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState('');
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

  const filtered = subjects.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.code.toLowerCase().includes(search.toLowerCase()) ||
      (s.faculty?.name && s.faculty.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Page Header with Search */}
      <PageHeader
        badge="Curriculum"
        title="My Enrolled Subjects"
        subtitle="Access course materials, chapter video lectures, assignments, and faculty notices."
        actions={
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by code, title, or faculty..."
              className="w-full pl-10 pr-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 shadow-2xs text-slate-900 transition-all placeholder:text-slate-400"
            />
          </div>
        }
      />

      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-200/80">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <p className="text-xs text-slate-500 font-medium">Loading your semester curriculum...</p>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={search ? 'No matching subjects found' : 'No courses enrolled'}
          description={
            search
              ? `We couldn't find any courses matching "${search}". Try clearing your search.`
              : 'You have not been assigned any subjects for your active semester. Please check with your department coordinator.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((subject) => (
            <div
              key={subject._id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/70 tracking-wider uppercase font-mono">
                    {subject.code}
                  </span>
                  <span className="text-xs text-slate-600 font-semibold bg-slate-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-amber-500" /> {subject.credits || 3} Credits
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-1">
                  {subject.name}
                </h3>

                <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                  {subject.description || 'Access unit-wise PDF lecture notes, video recordings, and assignments.'}
                </p>

                {/* Academic Metadata */}
                <div className="mt-3.5 flex flex-wrap gap-2 text-[11px] text-slate-400">
                  {subject.department && (
                    <span className="inline-flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded text-slate-600">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      {subject.department.code || subject.department.name}
                    </span>
                  )}
                  {subject.semester && (
                    <span className="inline-flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded text-slate-600">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      Sem {subject.semester.number || subject.semester.name}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2 mr-2 truncate">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0 border border-slate-200">
                    {subject.faculty?.name ? subject.faculty.name.charAt(0) : <User className="w-3.5 h-3.5" />}
                  </div>
                  <div className="truncate">
                    <span className="text-xs font-bold text-slate-900 block leading-tight truncate">
                      {subject.faculty?.name || 'Faculty TBA'}
                    </span>
                    <span className="text-[10px] text-slate-400 block truncate">
                      {subject.faculty?.designation || 'Course Faculty'}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/student/subjects/${subject._id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs shadow-blue-500/20 transition-all shrink-0 cursor-pointer"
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
  );
};

export default StudentSubjects;
