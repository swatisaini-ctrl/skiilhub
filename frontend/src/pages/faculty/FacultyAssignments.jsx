import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import PageHeader from '../../components/PageHeader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import {
  CheckSquare,
  Plus,
  Clock,
  Download,
  Users,
  Award,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  FileText,
  Trash2,
  Calendar,
  User,
  Paperclip,
} from 'lucide-react';

export const FacultyAssignments = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create Assignment Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [maxMarks, setMaxMarks] = useState(100);
  const [attachment, setAttachment] = useState(null);
  const [createSubjectId, setCreateSubjectId] = useState('');
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState('');

  // Grading Inspection Panel
  const [inspectAssignment, setInspectAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [gradeInput, setGradeInput] = useState({}); // { [submissionId]: { marks, feedback } }
  const [savingGradeId, setSavingGradeId] = useState(null);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await api.get('/subjects');
        const loaded = res.subjects || [];
        setSubjects(loaded);
        if (loaded.length > 0) {
          setSelectedSubjectId(loaded[0]._id);
          setCreateSubjectId(loaded[0]._id);
        }
      } catch (err) {
        console.error('Error fetching subjects:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSubjects();
  }, []);

  useEffect(() => {
    if (!selectedSubjectId) return;

    const fetchAssignments = async () => {
      try {
        const res = await api.get(`/assignments/subject/${selectedSubjectId}`);
        if (res.success) setAssignments(res.assignments || []);
      } catch (err) {
        console.error('Error fetching assignments:', err.message);
      }
    };

    fetchAssignments();
  }, [selectedSubjectId]);

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!title || !description || !dueDate) {
      setCreateError('Title, description, and due date are required.');
      return;
    }

    try {
      setSaving(true);
      setCreateError('');
      setCreateSuccess('');

      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('dueDate', dueDate);
      formData.append('maxMarks', maxMarks);
      formData.append('subjectId', createSubjectId);
      if (attachment) formData.append('file', attachment);

      const res = await api.post('/assignments', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setCreateSuccess('Assignment created successfully!');

      if (createSubjectId === selectedSubjectId) {
        setAssignments((prev) => [res.assignment, ...prev]);
      }

      setTimeout(() => {
        setShowCreateModal(false);
        setTitle('');
        setDescription('');
        setDueDate('');
        setAttachment(null);
        setCreateSuccess('');
      }, 1200);
    } catch (err) {
      setCreateError(err.message || 'Failed to create assignment.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenGrading = async (assign) => {
    setInspectAssignment(assign);
    setLoadingSubmissions(true);
    try {
      const res = await api.get(`/submissions/assignment/${assign._id}`);
      if (res.success) {
        const list = res.submissions || [];
        setSubmissions(list);

        // Pre-fill grade inputs
        const initial = {};
        list.forEach((s) => {
          initial[s._id] = {
            marks: s.marks !== null ? s.marks : '',
            feedback: s.feedback || '',
          };
        });
        setGradeInput(initial);
      }
    } catch (err) {
      alert(`Could not load submissions: ${err.message}`);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const handleSaveGrade = async (submissionId) => {
    const input = gradeInput[submissionId];
    if (!input || input.marks === '') {
      alert('Please enter a marks value.');
      return;
    }

    try {
      setSavingGradeId(submissionId);
      const res = await api.put(`/submissions/${submissionId}/grade`, {
        marks: Number(input.marks),
        feedback: input.feedback,
      });

      if (res.success) {
        // Update local status to graded
        setSubmissions((prev) =>
          prev.map((s) => (s._id === submissionId ? { ...s, ...res.submission } : s))
        );
      }
    } catch (err) {
      alert(`Failed to save grade: ${err.message}`);
    } finally {
      setSavingGradeId(null);
    }
  };

  const handleDownloadSubmission = async (submissionId, originalName) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/submissions/download/${submissionId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('skillhub_token')}`,
          },
        }
      );
      if (!response.ok) throw new Error('Download failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = originalName || 'submission-file';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(`Download failed: ${err.message}`);
    }
  };

  const handleDeleteAssignment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this assignment?')) return;
    try {
      await api.delete(`/assignments/${id}`);
      setAssignments((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Evaluation"
        title="Assignments & Grading Station"
        subtitle="Publish course tasks, review student file submissions, and assign verified grades with feedback."
        actions={
          <button
            onClick={() => {
              setShowCreateModal(true);
              setCreateError('');
              setCreateSuccess('');
            }}
            disabled={subjects.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs shadow-blue-500/25 transition-all disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Assignment</span>
          </button>
        }
      />

      {/* Subject Filter Bar */}
      {subjects.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <label className="text-xs font-bold text-slate-700 shrink-0">Viewing Subject:</label>
          <select
            value={selectedSubjectId}
            onChange={(e) => {
              setSelectedSubjectId(e.target.value);
              setCreateSubjectId(e.target.value);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 w-full max-w-md font-semibold text-slate-800"
          >
            {subjects.map((s) => (
              <option key={s._id} value={s._id}>
                {s.code} &bull; {s.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-3 bg-white rounded-3xl border border-slate-200/80">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <p className="text-xs text-slate-500 font-medium">Loading assignments...</p>
        </div>
      ) : assignments.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No assignments created yet"
          description="Click 'Create Assignment' above to set up your first homework, lab task, or term paper."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {assignments.map((assign) => (
            <div
              key={assign._id}
              className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-slate-300 transition-all"
            >
              <div className="space-y-2 max-w-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 uppercase font-mono">
                    Max Marks: {assign.maxMarks || 100}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                    Due: {new Date(assign.dueDate).toLocaleDateString()} &bull;{' '}
                    {new Date(assign.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900">{assign.title}</h3>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed whitespace-pre-line">
                  {assign.description}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => handleOpenGrading(assign)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700 text-xs font-semibold transition-all cursor-pointer"
                >
                  <Users className="w-4 h-4" />
                  <span>Inspect Submissions</span>
                </button>
                <button
                  onClick={() => handleDeleteAssignment(assign._id)}
                  className="p-2.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Delete Assignment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Assignment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-blue-700 uppercase bg-blue-50 px-2 py-0.5 rounded-md font-mono">
                  New Coursework
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">Create Assignment</h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{createSuccess}</span>
              </div>
            )}

            {createError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject *</label>
                <select
                  value={createSubjectId}
                  onChange={(e) => setCreateSubjectId(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
                >
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.code} &bull; {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Assignment Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Assignment 2: Binary Search Tree Implementation"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Instructions & Problem Statement *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed guidelines, submission format, and questions..."
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Due Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Maximum Marks *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(Number(e.target.value))}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Optional Reference Attachment (PDF/DOC)
                </label>
                <input
                  type="file"
                  accept=".pdf,.ppt,.pptx,.doc,.docx"
                  onChange={(e) => setAttachment(e.target.files[0])}
                  className="block w-full text-xs text-slate-500 file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs shadow-blue-500/25 flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{saving ? 'Publishing...' : 'Publish Assignment'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Submissions & Grading Drawer Modal */}
      {inspectAssignment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-indigo-700 uppercase bg-indigo-50 px-2 py-0.5 rounded-md font-mono">
                  Submission Review Panel
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">{inspectAssignment.title}</h3>
                <span className="text-xs text-slate-400">
                  Total Max Marks: {inspectAssignment.maxMarks} &bull; Due:{' '}
                  {new Date(inspectAssignment.dueDate).toLocaleDateString()}
                </span>
              </div>
              <button
                onClick={() => setInspectAssignment(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingSubmissions ? (
              <div className="p-12 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                <span>Loading student submissions...</span>
              </div>
            ) : submissions.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400">
                No students have submitted solutions for this assignment yet.
              </div>
            ) : (
              <div className="overflow-y-auto flex-1 divide-y divide-slate-100 pr-1">
                {submissions.map((sub) => {
                  const input = gradeInput[sub._id] || { marks: '', feedback: '' };

                  return (
                    <div key={sub._id} className="py-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-bold text-slate-900">{sub.student?.name}</span>
                          <span className="text-xs text-slate-500 ml-2 font-mono font-medium">
                            {sub.student?.rollNumber || sub.student?.email}
                          </span>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Submitted: {new Date(sub.submittedAt).toLocaleString()} &bull;{' '}
                            <span
                              className={`font-semibold ${
                                sub.status === 'late' ? 'text-rose-600' : 'text-emerald-600'
                              }`}
                            >
                              {sub.status === 'late' ? 'Late Submission' : 'On Time'}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDownloadSubmission(sub._id, sub.originalName)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors self-start cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Solution ({sub.originalName})</span>
                        </button>
                      </div>

                      {sub.comments && (
                        <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl italic border border-slate-100">
                          "{sub.comments}"
                        </p>
                      )}

                      {/* Grading inputs */}
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-1 items-center bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                        <div className="sm:col-span-1">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                            Marks (0 - {inspectAssignment.maxMarks})
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={inspectAssignment.maxMarks}
                            value={input.marks}
                            onChange={(e) =>
                              setGradeInput((prev) => ({
                                ...prev,
                                [sub._id]: { ...prev[sub._id], marks: e.target.value },
                              }))
                            }
                            placeholder="Score"
                            className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 font-mono font-bold text-slate-900"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                            Instructor Review & Remarks
                          </label>
                          <input
                            type="text"
                            value={input.feedback}
                            onChange={(e) =>
                              setGradeInput((prev) => ({
                                ...prev,
                                [sub._id]: { ...prev[sub._id], feedback: e.target.value },
                              }))
                            }
                            placeholder="Constructive feedback for student..."
                            className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 text-slate-800"
                          />
                        </div>

                        <div className="sm:col-span-1 pt-4 sm:pt-0">
                          <button
                            onClick={() => handleSaveGrade(sub._id)}
                            disabled={savingGradeId === sub._id}
                            className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                          >
                            {savingGradeId === sub._id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Award className="w-3.5 h-3.5" />
                            )}
                            <span>{sub.status === 'graded' ? 'Update Grade' : 'Save Grade'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyAssignments;
