import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';

import PublicLayout from './components/public/PublicLayout';
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import PortfolioPage from './pages/public/PortfolioPage';
import BlogsPage from './pages/public/BlogsPage';
import BlogDetailPage from './pages/public/BlogDetailPage';
import ContactPage from './pages/public/ContactPage';
import FaqPage from './pages/public/FaqPage';
import TestimonialsPage from './pages/public/TestimonialsPage';

const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const LeadsPage = lazy(() => import('./pages/admin/LeadsPage'));
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'));
const LogosPage = lazy(() => import('./pages/admin/LogosPage'));
const ServicesPage = lazy(() => import('./pages/admin/ServicesPage'));
const TestimonialsReelsPage = lazy(() => import('./pages/admin/TestimonialsReelsPage'));
const BlogsAdminPage = lazy(() => import('./pages/admin/BlogsAdminPage'));
const ContentAdminPage = lazy(() => import('./pages/admin/ContentAdminPage'));
const MediaLibraryPage = lazy(() => import('./pages/admin/MediaLibraryPage'));
const ProfilePage = lazy(() => import('./pages/admin/ProfilePage'));

function AdminFallback() {
  return (
    <div style={{ padding: 24, display: 'grid', gap: 14 }}>
      <div style={{ height: 32, width: '35%', borderRadius: 8, background: 'rgba(20,41,74,0.08)' }} />
      <div style={{ height: 180, width: '100%', borderRadius: 14, background: 'rgba(20,41,74,0.06)' }} />
    </div>
  );
}

function ProtectedAdminRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontFamily: 'Inter, sans-serif', color: '#14294a' }}>
        Verifying session…
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SiteProvider>
          <Toaster position="top-right" richColors closeButton />
          <Routes>
            {/* Public Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/services" element={<HomePage scrollTarget="svc" />} />
              <Route path="/about-us" element={<AboutPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/blogs" element={<BlogsPage />} />
              <Route path="/blogs/:slug" element={<BlogDetailPage />} />
              <Route path="/contact-us" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/testimonials" element={<TestimonialsPage />} />
            </Route>

            {/* Admin Auth */}
            <Route
              path="/admin/login"
              element={
                <Suspense fallback={<AdminFallback />}>
                  <AdminLoginPage />
                </Suspense>
              }
            />

            {/* Protected Admin Panel */}
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <Suspense fallback={<AdminFallback />}>
                    <AdminLayout />
                  </Suspense>
                </ProtectedAdminRoute>
              }
            >
              <Route index element={<Suspense fallback={<AdminFallback />}><DashboardPage /></Suspense>} />
              <Route path="leads" element={<Suspense fallback={<AdminFallback />}><LeadsPage /></Suspense>} />
              <Route path="settings" element={<Suspense fallback={<AdminFallback />}><SettingsPage /></Suspense>} />
              <Route path="logos" element={<Suspense fallback={<AdminFallback />}><LogosPage /></Suspense>} />
              <Route path="services" element={<Suspense fallback={<AdminFallback />}><ServicesPage /></Suspense>} />
              <Route path="testimonials" element={<Suspense fallback={<AdminFallback />}><TestimonialsReelsPage /></Suspense>} />
              <Route path="blogs" element={<Suspense fallback={<AdminFallback />}><BlogsAdminPage /></Suspense>} />
              <Route path="content" element={<Suspense fallback={<AdminFallback />}><ContentAdminPage /></Suspense>} />
              <Route path="media" element={<Suspense fallback={<AdminFallback />}><MediaLibraryPage /></Suspense>} />
              <Route path="profile" element={<Suspense fallback={<AdminFallback />}><ProfilePage /></Suspense>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SiteProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
