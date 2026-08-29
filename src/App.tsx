import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BackgroundGlow } from './components/BackgroundGlow';
import { ScrollToTop } from './components/ScrollToTop';
import { ProtectedRoute } from './components/ProtectedRoute';
import { SiteSettingsProvider, useSiteSettings } from './context/SiteSettingsContext';
import { AuthProvider } from './context/AuthContext';

// Route SEO Title Manager
const RouteTitleManager: React.FC = () => {
  const location = useLocation();
  const { settings } = useSiteSettings();
  const authorName = settings.name || 'Ashish Shahi Thakuree';

  useEffect(() => {
    const path = location.pathname;
    let title = `${authorName} | Freelance Web Developer`;

    if (path === '/') {
      title = `${authorName} | Freelance Web Developer & UI/UX Architect`;
    } else if (path === '/about') {
      title = `About | ${authorName}`;
    } else if (path === '/projects') {
      title = `Featured Projects & Case Studies | ${authorName}`;
    } else if (path.startsWith('/projects/')) {
      title = `Case Study | ${authorName}`;
    } else if (path === '/services') {
      title = `Services & Pricing Plans | ${authorName}`;
    } else if (path === '/proof') {
      title = `Client Proof & Verified Results | ${authorName}`;
    } else if (path === '/templates') {
      title = `Pre-built Templates Store | ${authorName}`;
    } else if (path === '/account') {
      title = `Client Portal | ${authorName}`;
    } else if (path === '/login') {
      title = `Client Sign In | ${authorName}`;
    } else if (path === '/contact') {
      title = `Contact & Project Inquiry | ${authorName}`;
    } else if (path === '/admin/login') {
      title = `Admin Access | ${authorName}`;
    } else if (path.startsWith('/admin')) {
      const sub = path.split('/')[2] || 'dashboard';
      const capitalized = sub.charAt(0).toUpperCase() + sub.slice(1).replace('-', ' ');
      title = `Admin ${capitalized} | ${authorName}`;
    }

    document.title = title;
  }, [location.pathname, authorName]);

  return null;
};

// Public Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { ContactPage } from './pages/ContactPage';
import { ProofPage } from './pages/ProofPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { AccountPage } from './pages/AccountPage';
import { LoginPage } from './pages/LoginPage';

// Admin Components & Pages
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminForgotPasswordPage } from './pages/admin/AdminForgotPasswordPage';
import { AdminResetPasswordPage } from './pages/admin/AdminResetPasswordPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminClientsPage } from './pages/admin/AdminClientsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminExpensesPage } from './pages/admin/AdminExpensesPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminServicesPage } from './pages/admin/AdminServicesPage';
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminTeamPage } from './pages/admin/AdminTeamPage';
import { AdminAccountPage } from './pages/admin/AdminAccountPage';
import { AdminProofPage } from './pages/admin/AdminProofPage';
import { AdminTemplatesPage } from './pages/admin/AdminTemplatesPage';
import { AdminTemplateRequestsPage } from './pages/admin/AdminTemplateRequestsPage';

const PublicLayout: React.FC = () => {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#0A0A0A] text-[#F4F4F5] selection:bg-[#0066FF]/30 selection:text-blue-200">
      <BackgroundGlow />
      <ScrollToTop />
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <SiteSettingsProvider>
      <AuthProvider>
        <BrowserRouter>
          <RouteTitleManager />
          <Routes>
            {/* Public Portfolio Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/proof" element={<ProofPage />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>

            {/* Standalone Admin Auth Routes */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
            <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />

            {/* Protected Admin Console Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="clients" element={<AdminClientsPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="expenses" element={<AdminExpensesPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="projects" element={<AdminProjectsPage />} />
              <Route path="services" element={<AdminServicesPage />} />
              <Route path="proof" element={<AdminProofPage />} />
              <Route path="templates" element={<AdminTemplatesPage />} />
              <Route path="template-requests" element={<AdminTemplateRequestsPage />} />
              <Route path="messages" element={<AdminMessagesPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
              <Route path="team" element={<AdminTeamPage />} />
              <Route path="account" element={<AdminAccountPage />} />
            </Route>

            {/* Catch-all route to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </SiteSettingsProvider>
  );
}
