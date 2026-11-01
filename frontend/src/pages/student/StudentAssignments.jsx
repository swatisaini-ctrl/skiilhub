import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import PageHeader from '../../components/PageHeader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileUp,
  Award,
  Loader2,
  X,
  Search,
  Calendar,
  ChevronRight,
} from 'lucide-react';

export const StudentAssignments = () => {
  const [subjects, setSubjects] = useState([]);
  const [allAssignments, setAllAssignments] = useState([]);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'pending' | 'submitted' | 'graded'
  const [loading, setLoading] = useState(true);

  // Submit modal
  const [submitModal, setSubmitModal] = useState(null);
  const [file, setFile] = useState(null);
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subjRes, submissRes] = await Promise.all([
          api.get('/subjects').catch(() => ({ subjects: [] })),
          api.get('/submissions/my').catch(() => ({ submissions: [] })),
        ]);

        const loadedSubjects = subjRes.subjects || [];
        setSubjects(loadedSubjects);
        setMySubmissions(submissRes.submissions || []);

        // Fetch assignments for each subject
        const assignPromises = loadedSubjects.map((s) =>
          api.get(`/assignments/subject/${s._id}`).catch(() => ({ assignments: [] }))
        );
        const assignResults = await Promise.all(assignPromises);
        const merged = assignResults.flatMap((r) => r.assignments || []);
        setAllAssignments(merged);
      } catch (err) {
        console.error('Failed to load assignments:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a file to submit (PDF, PPT, DOC, DOCX).');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');

      const formData = new FormData();
      formData.append('file', file);
      if (comments) formData.append('comments', comments);

      const res = await api.post(`/submissions/${submitModal._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccess(res.message || 'Assignment submitted successfully!');

      // Refresh submissions
      const updated = await api.get('/submissions/my');
      if (updated.success) setMySubmissions(updated.submissions || []);

      setTimeout(() => {
        setSubmitModal(null);
        setFile(null);
        setComments('');
        setSuccess('');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Submission upload failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const getSubmissionFor = (assignId) =>
    mySubmissions.find((s) => s.assignment?._id === assignId || s.assignment === assignId);

  const filteredAssignments = allAssignments.filter((assign) => {
    const sub = getSubmissionFor(assign._id);
    if (filter === 'pending') return !sub;
    if (filter === 'submitted') return sub && sub.status !== 'graded';
    if (filter === 'graded') return sub && sub.status === 'graded';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        badge="Academic Tasks"
        title="Assignments & Coursework"
        subtitle="Submit practical assignments, homework solutions, and view faculty marks & feedback."
        actions={
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            {['all', 'pending', 'submitted', 'graded'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-lg capitalize transition-all cursor-pointer ${
                  filter === tab
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        }
      />

      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-3 bg-white rounded-3xl border border-slate-200/80">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <p className="text-xs text-slate-500 font-medium">Loading coursework...</p>
        </div>
      ) : filteredAssignments.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={`No ${filter !== 'all' ? filter : ''} assignments found`}
          description={
            filter === 'pending'
              ? 'Awesome! You have completed all assignments across your enrolled subjects.'
              : 'There are no coursework tasks matching your active filter.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredAssignments.map((assign) => {
            const sub = getSubmissionFor(assign._id);
            const isOverdue = new Date() > new Date(assign.dueDate);

            return (
              <div
                key={assign._id}
                className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-slate-300 transition-all"
              >
                <div className="space-y-2 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 uppercase font-mono">
                      Max Marks: {assign.maxMarks || 100}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        isOverdue
                          ? 'bg-rose-50 text-rose-700 border border-rose-200/60'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                      }`}
                    >
                      Due: {new Date(assign.dueDate).toLocaleDateString()} &bull;{' '}
                      {new Date(assign.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{assign.title}</h3>

                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {assign.description}
                  </p>
                </div>

                {/* Actions & Status */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
                  {sub ? (
                    <div className="text-left sm:text-right">
                      <StatusBadge status={sub.status} />
                      {sub.status === 'graded' && (
                        <div className="mt-1 text-xs font-bold text-purple-700">
                          Score: {sub.marks} / {assign.maxMarks}
                        </div>
                      )}
                      {sub.feedback && (
                        <p className="text-[11px] text-slate-500 mt-1 italic max-w-xs">
                          "{sub.feedback}"
                        </p>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setSubmitModal(assign);
                        setError('');
                        setSuccess('');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs shadow-blue-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <FileUp className="w-4 h-4" />
                      <span>Submit Solution</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submit Solution Modal */}
      {submitModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-blue-700 uppercase bg-blue-50 px-2 py-0.5 rounded-md font-mono">
                  Upload Solution File
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{submitModal.title}</h3>
              </div>
              <button
                onClick={() => setSubmitModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {success && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Solution File (PDF, PPT, DOC, DOCX up to 25MB) *
                </label>
                <input
                  type="file"
                  required
                  accept=".pdf,.ppt,.pptx,.doc,.docx"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="block w-full text-xs text-slate-500 file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Remarks / Notes for Faculty
                </label>
                <textarea
                  rows={3}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Optional note describing your submission..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSubmitModal(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs shadow-blue-500/25 flex items-center gap-2 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{submitting ? 'Uploading to Server...' : 'Submit Solution'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentAssignments;
