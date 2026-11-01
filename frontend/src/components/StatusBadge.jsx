import React from 'react';

/**
 * StatusBadge — Consistent, elegant status indicator pills across the LMS
 */
export const StatusBadge = ({ status, type = 'status', className = '' }) => {
  if (!status) return null;

  const normalized = String(status).toLowerCase();

  // Role Badges
  if (type === 'role') {
    switch (normalized) {
      case 'admin':
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200/80 ${className}`}>
            Admin
          </span>
        );
      case 'faculty':
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 ${className}`}>
            Faculty
          </span>
        );
      case 'student':
      default:
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200/80 ${className}`}>
            Student
          </span>
        );
    }
  }

  // Priority Badges
  if (type === 'priority') {
    switch (normalized) {
      case 'high':
      case 'urgent':
        return (
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200/80 ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
            Urgent
          </span>
        );
      case 'medium':
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200/80 ${className}`}>
            Important
          </span>
        );
      default:
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200 ${className}`}>
            General
          </span>
        );
    }
  }

  // Submission Status
  switch (normalized) {
    case 'graded':
      return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 ${className}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
          Graded
        </span>
      );
    case 'submitted':
      return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 ${className}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
          Submitted
        </span>
      );
    case 'pending':
    case 'unsubmitted':
    default:
      return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 ${className}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
          Pending
        </span>
      );
  }
};

export default StatusBadge;
