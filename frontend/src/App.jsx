import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import DashboardShell from './components/DashboardShell';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import MsmeDashboard from './pages/MsmeDashboard';
import CreditSimulator from './pages/CreditSimulator';
import LoanRecommendations from './pages/LoanRecommendations';
import BankDashboard from './pages/BankDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Helper Route Wrapper: Checks token and matches role
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-zinc-400">
        Authenticating session...
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <DashboardShell>{children}</DashboardShell>;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* MSME Role Routes */}
          <Route 
            path="/msme" 
            element={
              <ProtectedRoute allowedRoles={['MSME']}>
                <MsmeDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/msme/simulator" 
            element={
              <ProtectedRoute allowedRoles={['MSME']}>
                <CreditSimulator />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/msme/loans" 
            element={
              <ProtectedRoute allowedRoles={['MSME']}>
                <LoanRecommendations />
              </ProtectedRoute>
            } 
          />

          {/* Bank Officer Role Routes */}
          <Route 
            path="/bank" 
            element={
              <ProtectedRoute allowedRoles={['BANK_OFFICER']}>
                <BankDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Admin Role Routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Fallback Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
