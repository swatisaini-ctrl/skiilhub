import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import PageHeader from '../../components/PageHeader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import {
  Calendar,
  Plus,
  Trash2,
  Building2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  CalendarDays,
} from 'lucide-react';

export const AdminSemesters = () => {
  const [departments, setDepartments] = useState([]);
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalDeptId, setModalDeptId] = useState('');
  const [number, setNumber] = useState(1);
  const [name, setName] = useState('Semester 1');
  const [academicYear, setAcademicYear] = useState('2025-2026');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      const list = res.departments || [];
      setDepartments(list);
      if (list.length > 0) {
        setSelectedDeptId(list[0]._id);
        setModalDeptId(list[0]._id);
      }
    } catch (err) {
      console.error('Failed to load departments:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchSemesters = async () => {
    if (!selectedDeptId) return;
    try {
      const res = await api.get(`/semesters?department=${selectedDeptId}`);
      if (res.success) setSemesters(res.semesters || []);
    } catch (err) {
      console.error('Failed to load semesters:', err.message);
    }
  };

  useEffect(() => {
    fetchSemesters();
  }, [selectedDeptId]);

  const handleOpenCreate = () => {
    setModalDeptId(selectedDeptId);
    const nextNum = semesters.length + 1 <= 8 ? semesters.length + 1 : 1;
    setNumber(nextNum);
    setName(`Semester ${nextNum}`);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleCreateSemester = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      await api.post('/semesters', {
        department: modalDeptId,
        number: Number(number),
        name,
        academicYear,
      });

      setSuccess('Semester configured successfully!');
      await fetchSemesters();
      setTimeout(() => setShowModal(false), 1200);
    } catch (err) {
      setError(err.message || 'Failed to configure semester.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to deactivate this semester?')) return;
    try {
      await api.delete(`/semesters/${id}`);
      setSemesters((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      alert(`Operation failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Structure"
        title="Semester Configuration"
        subtitle="Configure academic semesters (Semester 1 through 8) and link them to college departments."
        actions={
          <button
            onClick={handleOpenCreate}
            disabled={departments.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs shadow-blue-500/25 transition-all disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Semester</span>
          </button>
        }
      />

      {/* Department Filter Bar */}
      {departments.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <label className="text-xs font-bold text-slate-700 shrink-0">Filter by Department:</label>
          <select
            value={selectedDeptId}
            onChange={(e) => {
              setSelectedDeptId(e.target.value);
              setModalDeptId(e.target.value);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 w-full max-w-md font-semibold text-slate-800"
          >
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-3 bg-white rounded-3xl border border-slate-200/80">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <p className="text-xs text-slate-500 font-medium">Loading semesters...</p>
        </div>
      ) : departments.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No departments found"
          description="You must create at least one department first before configuring semesters."
        />
      ) : semesters.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No semesters for this department"
          description="Click 'Add Semester' above to set up Semester 1 to Semester 8 for this branch."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {semesters.map((sem) => (
            <div
              key={sem._id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs border border-blue-200/60 font-mono">
                    #{sem.number}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-mono">
                    {sem.academicYear}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {sem.name}
                </h3>

                <span className="text-xs text-slate-400 mt-1 block">
                  {sem.department?.name || 'Department'}
                </span>
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Active Term
                </span>
                <button
                  onClick={() => handleDelete(sem._id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Deactivate Semester"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-blue-700 uppercase bg-blue-50 px-2 py-0.5 rounded-md font-mono">
                  Curriculum Term
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">Configure Academic Semester</h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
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

            <form onSubmit={handleCreateSemester} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Academic Department *
                </label>
                <select
                  value={modalDeptId}
                  onChange={(e) => setModalDeptId(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:bg-white focus:outline-hidden font-semibold"
                >
                  {departments.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Semester Number (1-8) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    required
                    value={number}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setNumber(val);
                      setName(`Semester ${val}`);
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:bg-white focus:outline-hidden font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Academic Year *
                  </label>
                  <input
                    type="text"
                    required
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    placeholder="2025-2026"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:bg-white focus:outline-hidden font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Semester Display Title *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:bg-white focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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
                  <span>{saving ? 'Configuring...' : 'Add Semester'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSemesters;
