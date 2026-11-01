import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';

// Public Pages
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import StudentSubjects from './pages/student/StudentSubjects.jsx';
import StudentClassroom from './pages/student/StudentClassroom.jsx';
import StudentAssignments from './pages/student/StudentAssignments.jsx';
import StudentProgress from './pages/student/StudentProgress.jsx';

// Faculty Pages
import FacultyDashboard from './pages/faculty/FacultyDashboard.jsx';
import FacultySubjects from './pages/faculty/FacultySubjects.jsx';
import FacultyMaterials from './pages/faculty/FacultyMaterials.jsx';
import FacultyVideos from './pages/faculty/FacultyVideos.jsx';
import FacultyAssignments from './pages/faculty/FacultyAssignments.jsx';
import FacultyAnnouncements from './pages/faculty/FacultyAnnouncements.jsx';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminDepartments from './pages/admin/AdminDepartments.jsx';
import AdminSemesters from './pages/admin/AdminSemesters.jsx';
import AdminSubjects from './pages/admin/AdminSubjects.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminAnnouncements from './pages/admin/AdminAnnouncements.jsx';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Student Protected Portal */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/student/dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="subjects" element={<StudentSubjects />} />
            <Route path="subjects/:id" element={<StudentClassroom />} />
            <Route path="assignments" element={<StudentAssignments />} />
            <Route path="progress" element={<StudentProgress />} />
          </Route>

          {/* Faculty Protected Portal */}
          <Route
            path="/faculty"
            element={
              <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/faculty/dashboard" replace />} />
            <Route path="dashboard" element={<FacultyDashboard />} />
            <Route path="subjects" element={<FacultySubjects />} />
            <Route path="materials" element={<FacultyMaterials />} />
            <Route path="videos" element={<FacultyVideos />} />
            <Route path="assignments" element={<FacultyAssignments />} />
            <Route path="announcements" element={<FacultyAnnouncements />} />
          </Route>

          {/* Admin Protected Portal */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="departments" element={<AdminDepartments />} />
            <Route path="semesters" element={<AdminSemesters />} />
            <Route path="subjects" element={<AdminSubjects />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="announcements" element={<AdminAnnouncements />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
