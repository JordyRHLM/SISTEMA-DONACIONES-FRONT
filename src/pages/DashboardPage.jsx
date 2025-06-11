import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  Button,
  LinearProgress,
  Chip,
  CircularProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  TrendingUp,
  Campaign,
  VolunteerActivism as Volunteer,
  Business,
  Add,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency } from '../utils/formatters';
import { USER_ROLES } from '../utils/constants';
import { useNavigate } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';

const DashboardPage = () => {
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalDonations: 0,
    activeCampaigns: 0,
    totalVolunteers: 0,
    organizationsHelped: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'error'
  });

  // Mock data - mantenemos tu estructura original para campaigns
  const recentCampaigns = [
    {
      id: 1,
      title: 'Food Drive for Local Shelter',
      progress: 75,
      raised: 7500,
      goal: 10000,
      status: 'ACTIVE',
    },
    {
      id: 2,
      title: 'Educational Support Program',
      progress: 45,
      raised: 22500,
      goal: 50000,
      status: 'ACTIVE',
    },
    {
      id: 3,
      title: 'Medical Equipment Fund',
      progress: 90,
      raised: 18000,
      goal: 20000,
      status: 'ACTIVE',
    },
  ];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { success, data, error } = await dashboardService.getStats();
        
        if (success) {
          setStats({
            totalDonations: data.totalDonations, // Valor real del backend
            activeCampaigns: data.activeCampaigns,
            totalVolunteers: data.totalVolunteers,
            organizationsHelped: data.organizationsHelped,
          });
          setError(null);
        } else {
          setError(error);
          setSnackbar({
            open: true,
            message: error,
            severity: 'error'
          });
        }
      } catch (err) {
        setError('Failed to load dashboard data');
        setSnackbar({
          open: true,
          message: 'Failed to load dashboard data',
          severity: 'error'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const StatCard = ({ title, value, icon, color = 'primary' }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ bgcolor: `${color}.main`, mr: 2 }}>
            {icon}
          </Avatar>
          <Typography variant="h6" component="div">
            {title}
          </Typography>
        </Box>
        <Typography variant="h4" component="div" fontWeight="bold">
          {typeof value === 'number' && title.includes('Donations') 
            ? formatCurrency(value) 
            : value}
        </Typography>
      </CardContent>
    </Card>
  );

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="70vh">
        <CircularProgress size={80} thickness={4} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="40vh"
        flexDirection="column"
        textAlign="center"
      >
        <Typography variant="h6" color="error" gutterBottom>
          ⚠️ Couldn't load dashboard data
        </Typography>
        <Typography sx={{ mb: 3 }}>{error}</Typography>
        <Button
          variant="contained"
          onClick={() => window.location.reload()}
        >
          Try Again
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" component="h1" fontWeight="bold">
            Bienvenido {user?.nombre}!!!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Here's what's happening with your donations and campaigns
          </Typography>
        </Box>
        
        {hasRole(USER_ROLES.ORGANIZATION_OWNER) && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/campaigns/create')}
            sx={{ px: 3 }}
          >
            Create Campaign
          </Button>
        )}
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total de Donaciones"
            value={stats.totalDonations}
            icon={<TrendingUp />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Campañas Activas"
            value={stats.activeCampaigns}
            icon={<Campaign />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total de Voluntarios"
            value={stats.totalVolunteers}
            icon={<Volunteer />}
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Organizaciones Ayudadas"
            value={stats.organizationsHelped}
            icon={<Business />}
            color="info"
          />
        </Grid>
      </Grid>

      {/* Sección de Campaigns (mantenida exactamente igual) */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" component="h2" fontWeight="bold">
              Recent Campaigns
            </Typography>
            <Button 
              variant="outlined" 
              onClick={() => navigate('/campaigns')}
            >
              View All
            </Button>
          </Box>

          <Grid container spacing={3}>
            {recentCampaigns.map((campaign) => (
              <Grid item xs={12} md={4} key={campaign.id}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="h6" component="h3" gutterBottom>
                        {campaign.title}
                      </Typography>
                      <Chip 
                        label={campaign.status} 
                        color="success" 
                        size="small"
                        sx={{ mb: 2 }}
                      />
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                          Progress
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {campaign.progress}%
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={campaign.progress}
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2">
                        Raised: <strong>{formatCurrency(campaign.raised)}</strong>
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Goal: {formatCurrency(campaign.goal)}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Snackbar para notificaciones */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default DashboardPage;