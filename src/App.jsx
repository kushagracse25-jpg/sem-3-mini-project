import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';

import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';

import { LiquidBackground } from './components/glass/LiquidBackground';
import { GlassNav } from './components/glass/GlassNav';
import { GlassSkeleton } from './components/glass/GlassSkeleton';
import { HelpChatbot } from './components/shared/HelpChatbot';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VendorDashboardPage } from './pages/VendorDashboardPage';
import { VendorComplaintsPage } from './pages/VendorComplaintsPage';
import { VendorSchemesPage } from './pages/VendorSchemesPage';
import { VerifyPage } from './pages/VerifyPage';
import { ZonesPage } from './pages/ZonesPage';
import { InfoPage } from './pages/InfoPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminApplicationsPage } from './pages/AdminApplicationsPage';
import { AdminVendorsPage } from './pages/AdminVendorsPage';
import { AdminComplaintsPage } from './pages/AdminComplaintsPage';
import { AdminZonesPage } from './pages/AdminZonesPage';
import { AdminAnnouncementsPage } from './pages/AdminAnnouncementsPage';

function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12 space-y-4">
        <GlassSkeleton className="h-36 rounded-[28px]" />
        <GlassSkeleton className="h-64 rounded-[28px]" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'vendor' ? '/vendor/dashboard' : '/admin/dashboard'} replace />;
  }
  return children;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -8, filter: 'blur(8px)' }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 pt-[104px] pb-24 min-[900px]:pb-12 box-border"
      >
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/zones" element={<ZonesPage />} />
          <Route path="/info" element={<InfoPage />} />
          <Route path="/vendor/schemes" element={<VendorSchemesPage />} />

          {/* Vendor Protected Routes */}
          <Route
            path="/register"
            element={
              <ProtectedRoute roles={['vendor']}>
                <RegisterPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vendor/dashboard"
            element={
              <ProtectedRoute roles={['vendor']}>
                <VendorDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vendor/complaints"
            element={
              <ProtectedRoute roles={['vendor']}>
                <VendorComplaintsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin / Officer Protected Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute roles={['admin', 'officer']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/applications"
            element={
              <ProtectedRoute roles={['admin', 'officer']}>
                <AdminApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/vendors"
            element={
              <ProtectedRoute roles={['admin', 'officer']}>
                <AdminVendorsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/complaints"
            element={
              <ProtectedRoute roles={['admin', 'officer']}>
                <AdminComplaintsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/zones"
            element={
              <ProtectedRoute roles={['admin', 'officer']}>
                <AdminZonesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/announcements"
            element={
              <ProtectedRoute roles={['admin', 'officer']}>
                <AdminAnnouncementsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <LanguageProvider>
          <AuthProvider>
            <ToastProvider>
              <LiquidBackground />
              <GlassNav />
              <AnimatedRoutes />
              <HelpChatbot />
            </ToastProvider>
          </AuthProvider>
        </LanguageProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
