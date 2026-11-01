import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import PageHeader from '../../components/PageHeader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import {
  Award,
  FileText,
  CheckCircle2,
  TrendingUp,
  Calendar,
  Loader2,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

export const StudentProgress = () => {
  const [data, setData] = useState({ stats: null, submissions: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const res = await api.get('/submissions/my');
        if (res.success) setData(res);
      } catch (err) {
        console.error('Error fetching progress:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, []);

  const stats = data.stats || {
    totalSubmissions: 0,
    gradedCount: 0,
    totalScoreScored: 0,
    totalMaxMarks: 0,
    averagePercentage: 0,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Analytics"
        title="My Academic Performance"
        subtitle="Track your submission completion rate, average percentage, and instructor marks sheet."
      />

      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-3 bg-white rounded-3xl border border-slate-200/80">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <p className="text-xs text-slate-500 font-medium">Calculating your grade performance...</p>
        </div>
      ) : (
        <>
          {/* Progress Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between hover:border-slate-300 transition-all">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Cumulative Score
                </span>
                <span className="text-3xl font-extrabold text-blue-600 mt-1 block tracking-tight">
                  {stats.averagePercentage || 0}%
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5 block font-medium">
                  {stats.totalScoreScored || 0} / {stats.totalMaxMarks || 0} Total Marks Earned
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between hover:border-slate-300 transition-all">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Assignments Submitted
                </span>
                <span className="text-3xl font-extrabold text-teal-600 mt-1 block tracking-tight">
                  {stats.totalSubmissions || 0}
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5 block font-medium">
                  Coursework files uploaded
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100">
                <FileText className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between hover:border-slate-300 transition-all">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Evaluated By Faculty
                </span>
                <span className="text-3xl font-extrabold text-purple-600 mt-1 block tracking-tight">
                  {stats.gradedCount || 0}
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5 block font-medium">
                  Graded with written remarks
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
                <Award className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Submissions & Marks Table */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Submission History & Official Grade Sheet
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Verified marks assigned by your department course instructors.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-lg">
                {data.submissions?.length || 0} Record(s)
              </span>
            </div>

            {data.submissions?.length === 0 ? (
              <EmptyState
                icon={Award}
                title="No assignment submissions yet"
                description="Once you submit your coursework and instructors grade your responses, your grade sheet will be generated here."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100 uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="px-5 py-3.5">Assignment</th>
                      <th className="px-5 py-3.5">Subject</th>
                      <th className="px-5 py-3.5">Submitted Date</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Score / Max</th>
                      <th className="px-5 py-3.5">Instructor Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.submissions.map((sub) => (
                      <tr key={sub._id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-slate-900">
                          {sub.assignment?.title || 'Coursework'}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          <span className="font-mono text-[10px] font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded mr-1.5 border border-blue-200/60">
                            {sub.assignment?.subject?.code || 'SUBJ'}
                          </span>
                          <span className="font-medium text-slate-800">
                            {sub.assignment?.subject?.name}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 font-mono text-[11px]">
                          {new Date(sub.submittedAt).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={sub.status} />
                        </td>
                        <td className="px-5 py-3.5 font-bold text-slate-900">
                          {sub.marks !== null ? (
                            <span className="text-blue-600 font-mono">
                              {sub.marks} / {sub.assignment?.maxMarks}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-normal italic text-[11px]">
                              Pending Evaluation
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 max-w-xs">
                          {sub.feedback ? (
                            <span className="italic font-medium text-slate-700">
                              "{sub.feedback}"
                            </span>
                          ) : (
                            <span className="text-slate-300 italic">None provided</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default StudentProgress;
