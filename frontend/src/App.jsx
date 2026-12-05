import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import ProblemsList from './pages/ProblemsList';
import ProblemIDE from './pages/ProblemIDE';
import SubmissionsList from './pages/SubmissionsList';
import TeacherDashboard from './pages/TeacherDashboard';
import ProblemCreator from './pages/ProblemCreator';
import Profile from './pages/Profile';

import ErrorBoundary from './components/ErrorBoundary';

// Route Guard for authenticated users
const ProtectedRoute = ({ children, allowedRoles, useLayout = true }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070913] flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-slate-400 text-sm font-semibold">Resuming secure session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const target = (user.role === 'Teacher' || user.role === 'Admin') ? '/teacher' : '/';
    return <Navigate to={target} replace />;
  }

  if (!useLayout) {
    return <div className="min-h-screen bg-[#1a1a1a] text-[#eff1f6] font-sans antialiased">{children}</div>;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student & Shared Protected Routes */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute allowedRoles={['Student', 'Teacher', 'Admin']}>
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/problems" 
            element={
              <ProtectedRoute allowedRoles={['Student', 'Teacher', 'Admin']}>
                <ProblemsList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/problems/:id" 
            element={
              <ProtectedRoute allowedRoles={['Student', 'Teacher', 'Admin']} useLayout={false}>
                <ErrorBoundary>
                  <ProblemIDE />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/submissions" 
            element={
              <ProtectedRoute allowedRoles={['Student', 'Teacher', 'Admin']}>
                <SubmissionsList />
              </ProtectedRoute>
            } 
          />

          {/* Teacher / Admin Protected Routes */}
          <Route 
            path="/teacher" 
            element={
              <ProtectedRoute allowedRoles={['Teacher', 'Admin']}>
                <TeacherDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/teacher/analytics" 
            element={
              <ProtectedRoute allowedRoles={['Teacher', 'Admin']}>
                <TeacherDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/teacher/problems/new" 
            element={
              <ProtectedRoute allowedRoles={['Teacher', 'Admin']}>
                <ProblemCreator />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/teacher/problems/:id/edit" 
            element={
              <ProtectedRoute allowedRoles={['Teacher', 'Admin']}>
                <ProblemCreator />
              </ProtectedRoute>
            } 
          />

          {/* Fallback Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
