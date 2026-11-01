import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import {
  BookOpen,
  FileText,
  Video,
  Download,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Megaphone,
  User,
  ArrowLeft,
  Loader2,
  FileUp,
  X,
  Play,
  Award,
  Building2,
  CalendarDays,
  ExternalLink,
  ChevronRight,
  FileSpreadsheet,
} from 'lucide-react';

export const StudentClassroom = () => {
  const { id: subjectId } = useParams();
  const [subject, setSubject] = useState(null);
  const [activeTab, setActiveTab] = useState('materials'); // 'materials' | 'videos' | 'assignments' | 'announcements'

  const [materials, setMaterials] = useState([]);
  const [videos, setVideos] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Video Player Modal State
  const [selectedVideo, setSelectedVideo] = useState(null);

  // Submit Modal State
  const [submitAssignmentModal, setSubmitAssignmentModal] = useState(null);
  const [submitFile, setSubmitFile] = useState(null);
  const [submitComments, setSubmitComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const fetchClassroomData = async () => {
      try {
        setLoading(true);
        const [subjRes, matRes, vidRes, assignRes, submissRes, annRes] = await Promise.all([
          api.get(`/subjects/${subjectId}`),
          api.get(`/materials/subject/${subjectId}`).catch(() => ({ materials: [] })),
          api.get(`/videos/subject/${subjectId}`).catch(() => ({ videos: [] })),
          api.get(`/assignments/subject/${subjectId}`).catch(() => ({ assignments: [] })),
          api.get('/submissions/my').catch(() => ({ submissions: [] })),
          api.get(`/announcements?subject=${subjectId}`).catch(() => ({ announcements: [] })),
        ]);

        if (subjRes.success) setSubject(subjRes.subject);
        if (matRes.success) setMaterials(matRes.materials || []);
        if (vidRes.success) setVideos(vidRes.videos || []);
        if (assignRes.success) setAssignments(assignRes.assignments || []);
        if (submissRes.success) setMySubmissions(submissRes.submissions || []);
        if (annRes.success) setAnnouncements(annRes.announcements || []);
      } catch (err) {
        console.error('Failed to load classroom:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchClassroomData();
  }, [subjectId]);

  // Handle Secure File Download
  const handleDownload = async (materialId, originalName) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/materials/download/${materialId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('skillhub_token')}`,
          },
        }
      );
      if (!response.ok) throw new Error('File download failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = originalName || 'study-material';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(`Could not download file: ${err.message}`);
    }
  };

  // Handle Assignment Submission
  const handleSubmitAssignment = async (e) => {
    e.preventDefault();
    if (!submitFile) {
      setSubmitError('Please choose a file to upload (PDF, PPT, DOC, DOCX).');
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError('');
      setSubmitSuccess('');

      const formData = new FormData();
      formData.append('file', submitFile);
      if (submitComments) formData.append('comments', submitComments);

      const res = await api.post(`/submissions/${submitAssignmentModal._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSubmitSuccess(res.message || 'Assignment submitted successfully!');
      // Update local submissions list
      const updatedSubmissions = await api.get('/submissions/my');
      if (updatedSubmissions.success) setMySubmissions(updatedSubmissions.submissions || []);

      setTimeout(() => {
        setSubmitAssignmentModal(null);
        setSubmitFile(null);
        setSubmitComments('');
        setSubmitSuccess('');
      }, 1500);
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit assignment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center gap-3 bg-white rounded-3xl border border-slate-200/90 shadow-xs">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-xs text-slate-500 font-medium">Entering digital classroom...</p>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-xs">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
        <h2 className="text-base font-bold text-slate-900">Course Classroom Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">
          This subject does not exist or you do not have permission to view it.
        </p>
        <Link
          to="/student/subjects"
          className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Enrolled Subjects</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Classroom Top Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
        <Link
          to="/student/subjects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Enrolled Subjects</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60 uppercase font-mono tracking-wider">
                {subject.code}
              </span>
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                {subject.credits || 3} Credits
              </span>
              {subject.department && (
                <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-slate-400" />
                  {subject.department.name}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {subject.name}
            </h1>

            {subject.description && (
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">
                {subject.description}
              </p>
            )}
          </div>

          {/* Instructor Chip */}
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 self-start shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-900 to-blue-900 text-white flex items-center justify-center text-xs font-bold shadow-xs">
              {subject.faculty?.name ? subject.faculty.name.charAt(0) : <User className="w-4 h-4" />}
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block leading-tight">
                {subject.faculty?.name || 'Faculty Assigned'}
              </span>
              <span className="text-[11px] text-slate-500 block">
                {subject.faculty?.designation || 'Course Faculty'}
              </span>
              {subject.faculty?.email && (
                <span className="text-[10px] text-blue-600 font-mono block">
                  {subject.faculty.email}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-8 pt-4 border-t border-slate-100 overflow-x-auto">
          <button
            onClick={() => setActiveTab('materials')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              activeTab === 'materials'
                ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Study Notes & Materials ({materials.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('videos')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              activeTab === 'videos'
                ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Lecture Videos ({videos.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('assignments')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              activeTab === 'assignments'
                ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Assignments & Homework ({assignments.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('announcements')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              activeTab === 'announcements'
                ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Subject Notices ({announcements.length})</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Notes & Study Material */}
      {activeTab === 'materials' && (
        <div className="space-y-4">
          {materials.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No study materials uploaded yet"
              description="Your instructor has not uploaded lecture notes or presentation slides for this subject yet."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {materials.map((mat) => (
                <div
                  key={mat._id}
                  className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 uppercase font-mono">
                        Unit {mat.unit}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                        {mat.fileType || 'PDF'}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm leading-snug group-hover:text-blue-600 transition-colors">
                      {mat.title}
                    </h3>

                    {mat.description && (
                      <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                        {mat.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-mono">
                      {mat.fileSize ? `${(mat.fileSize / (1024 * 1024)).toFixed(2)} MB` : 'PDF'} &bull;{' '}
                      {new Date(mat.createdAt).toLocaleDateString()}
                    </span>
                    <button
                      onClick={() => handleDownload(mat._id, mat.originalName)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs shadow-blue-500/20 transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Lecture Videos */}
      {activeTab === 'videos' && (
        <div className="space-y-4">
          {videos.length === 0 ? (
            <EmptyState
              icon={Video}
              title="No recorded lecture videos"
              description="Your instructor will share recorded classes and chapter video links here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {videos.map((vid) => (
                <div
                  key={vid._id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 uppercase font-mono">
                        Unit {vid.unit}
                      </span>
                      {vid.duration && (
                        <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" /> {vid.duration}
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors line-clamp-1">
                      {vid.title}
                    </h3>

                    {vid.description && (
                      <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                        {vid.description}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => setSelectedVideo(vid)}
                    className="mt-5 w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Watch Recorded Lecture</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Assignments */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No active assignments"
              description="You have no homework or lab tasks pending for this course."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {assignments.map((assign) => {
                const submission = mySubmissions.find(
                  (s) => s.assignment?._id === assign._id || s.assignment === assign._id
                );
                const isOverdue = new Date() > new Date(assign.dueDate);

                return (
                  <div
                    key={assign._id}
                    className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-slate-300 transition-all"
                  >
                    <div className="space-y-2 max-w-xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 uppercase">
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

                      <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                        {assign.description}
                      </p>
                    </div>

                    {/* Submission status & actions */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
                      {submission ? (
                        <div className="text-left sm:text-right">
                          <StatusBadge status={submission.status} />
                          {submission.status === 'graded' && (
                            <div className="mt-1 text-xs font-bold text-purple-700">
                              Score: {submission.marks} / {assign.maxMarks}
                            </div>
                          )}
                          {submission.feedback && (
                            <p className="text-[11px] text-slate-500 mt-1 italic max-w-xs">
                              "{submission.feedback}"
                            </p>
                          )}
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setSubmitAssignmentModal(assign);
                            setSubmitError('');
                            setSubmitSuccess('');
                          }}
                          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs shadow-blue-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <FileUp className="w-4 h-4" />
                          <span>Submit Assignment</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Announcements */}
      {activeTab === 'announcements' && (
        <div className="space-y-4">
          {announcements.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="No subject-specific notices"
              description="Instructor circulars for this course will appear here."
            />
          ) : (
            announcements.map((ann) => (
              <div
                key={ann._id}
                className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-slate-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <StatusBadge status={ann.priority} type="priority" />
                  <span className="text-xs text-slate-400 font-medium">
                    {new Date(ann.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">{ann.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                  {ann.content}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Video Lecture Modal Player */}
      {selectedVideo && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-indigo-700 uppercase bg-indigo-50 px-2 py-0.5 rounded-md font-mono">
                  Unit {selectedVideo.unit} Lecture
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{selectedVideo.title}</h3>
              </div>
              <button
                onClick={() => setSelectedVideo(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video frame container */}
            <div className="aspect-video w-full rounded-2xl bg-slate-950 overflow-hidden flex items-center justify-center text-white relative shadow-inner">
              {selectedVideo.videoUrl.includes('youtube.com') || selectedVideo.videoUrl.includes('youtu.be') ? (
                <iframe
                  src={selectedVideo.videoUrl.replace('watch?v=', 'embed/')}
                  title={selectedVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="text-center p-6 space-y-3">
                  <Video className="w-12 h-12 text-slate-400 mx-auto" />
                  <p className="text-sm font-medium text-slate-200">External Streaming Video</p>
                  <a
                    href={selectedVideo.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <span>Open in New Tab</span>
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </a>
                </div>
              )}
            </div>

            {selectedVideo.description && (
              <p className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl leading-relaxed">
                {selectedVideo.description}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Submit Assignment Modal */}
      {submitAssignmentModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-blue-700 uppercase bg-blue-50 px-2 py-0.5 rounded-md font-mono">
                  Assignment Submission
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{submitAssignmentModal.title}</h3>
              </div>
              <button
                onClick={() => setSubmitAssignmentModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {submitError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitAssignment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Submission File (PDF, PPT, DOC, DOCX up to 25MB) *
                </label>
                <input
                  type="file"
                  required
                  accept=".pdf,.ppt,.pptx,.doc,.docx"
                  onChange={(e) => setSubmitFile(e.target.files[0])}
                  className="block w-full text-xs text-slate-500 file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Optional Student Remarks / Solution Notes
                </label>
                <textarea
                  rows={3}
                  value={submitComments}
                  onChange={(e) => setSubmitComments(e.target.value)}
                  placeholder="e.g., Completed all practical problems. Attached solution report."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSubmitAssignmentModal(null)}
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
                  <span>{submitting ? 'Uploading to Server...' : 'Submit to Instructor'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentClassroom;
