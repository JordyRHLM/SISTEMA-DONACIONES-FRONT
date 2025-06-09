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
              {/* Rutas Públicas */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/unauthorized" element={<Layout><div>No autorizado - No tienes permiso para acceder a esta página</div></Layout>} />
              
              {/* Rutas Protegidas - Acceso para todos los usuarios autenticados por defecto */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute roles={[USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER, USER_ROLES.REGULAR_USER]}>
                    <Layout><DashboardPage /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute> {/* Por defecto, cualquier usuario autenticado */}
                    <Layout><ProfilePage /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/campaigns"
                element={
                  <ProtectedRoute> {/* Por defecto, cualquier usuario autenticado */}
                    <Layout><CampaignsPage /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/campaigns/:id"
                element={
                  <ProtectedRoute> {/* Por defecto, cualquier usuario autenticado */}
                    <Layout><CampaignDetailPage /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/donations"
                element={
                  <ProtectedRoute> {/* Por defecto, cualquier usuario autenticado */}
                    <Layout><DonationsPage /></Layout>
                  </ProtectedRoute>
                }
              />

              {/* Rutas Protegidas con Roles Específicos */}
              <Route
                path="/campaigns/create"
                element={
                  <ProtectedRoute roles={[USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER]}>
                    <Layout><CreateCampaignPage /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/organizations"
                element={
                  <ProtectedRoute roles={[USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER]}>
                    <Layout><OrganizationsPage /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/collaborations"
                element={
                  <ProtectedRoute roles={[USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER]}>
                    <Layout><CollaborationsPage /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/analytics"
                element={
                  <ProtectedRoute roles={[USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER]}>
                    <Layout><AnalyticsPage /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute roles={[USER_ROLES.ADMIN]}>
                    <Layout><SettingsPage /></Layout>
                  </ProtectedRoute>
                }
              />
              
              {/* Rutas de Redirección y 404 */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route
                path="*"
                element={
                  <Layout>
                    <div>Página No Encontrada</div>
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
