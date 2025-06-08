import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/layout/Layout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CampaignsPage from './pages/campaigns/CampaignsPage';
import CampaignDetailPage from './pages/campaigns/CampaignDetailPage';
import CreateCampaignPage from './pages/campaigns/CreateCampaignPage';
import DonationsPage from './pages/donations/DonationsPage';
import OrganizationsPage from './pages/organizations/OrganizationsPage';
import CollaborationsPage from './pages/collaborations/CollaborationsPage';
import AnalyticsPage from './pages/analytics/AnalyticsPage';
import SettingsPage from './pages/settings/SettingsPage';
import ProfilePage from './pages/profile/ProfilePage';
import { USER_ROLES } from './utils/constants';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <DashboardPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              
              {/* Profile Routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <ProfilePage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              
              {/* Campaigns Routes */}
              <Route
                path="/campaigns"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <CampaignsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/campaigns/create"
                element={
                  <ProtectedRoute roles={[USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER]}>
                    <Layout>
                      <CreateCampaignPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/campaigns/:id"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <CampaignDetailPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              
              {/* Donations Routes */}
              <Route
                path="/donations"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <DonationsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              
              {/* Organizations Routes */}
              <Route
                path="/organizations"
                element={
                  <ProtectedRoute roles={[USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER]}>
                    <Layout>
                      <OrganizationsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              
              {/* Collaborations Routes */}
              <Route
                path="/collaborations"
                element={
                  <ProtectedRoute roles={[USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER]}>
                    <Layout>
                      <CollaborationsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              
              {/* Analytics Routes */}
              <Route
                path="/analytics"
                element={
                  <ProtectedRoute roles={[USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER]}>
                    <Layout>
                      <AnalyticsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              
              {/* Settings Routes */}
              <Route
                path="/settings"
                element={
                  <ProtectedRoute roles={[USER_ROLES.ADMIN]}>
                    <Layout>
                      <SettingsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              
              {/* Unauthorized Route */}
              <Route
                path="/unauthorized"
                element={
                  <Layout>
                    <div>Unauthorized - You don't have permission to access this page</div>
                  </Layout>
                }
              />
              
              {/* Default Redirect */}
              <Route path="/" element={<Navigate to="/dashboard\" replace />} />
              
              {/* 404 Route */}
              <Route
                path="*"
                element={
                  <Layout>
                    <div>Page Not Found</div>
                  </Layout>
                }
              />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;