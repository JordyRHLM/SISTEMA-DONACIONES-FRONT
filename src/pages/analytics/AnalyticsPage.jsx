import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
} from '@mui/material';
import {
  TrendingUp,
  People,
  Campaign,
  AttachMoney,
} from '@mui/icons-material';

const AnalyticsPage = () => {
  // Mock data - replace with real analytics data
  const stats = {
    totalDonations: 125000,
    totalCampaigns: 45,
    totalUsers: 1250,
    conversionRate: 15.5,
  };

  const StatCard = ({ title, value, icon, color = 'primary', change }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h6" color="text.secondary">
              {title}
            </Typography>
            <Typography variant="h4" fontWeight="bold" sx={{ mt: 1 }}>
              {value}
            </Typography>
            {change && (
              <Typography 
                variant="body2" 
                color={change > 0 ? 'success.main' : 'error.main'}
                sx={{ mt: 1 }}
              >
                {change > 0 ? '+' : ''}{change}% from last month
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              bgcolor: `${color}.main`,
              color: 'white',
              borderRadius: 2,
              p: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        overflowX: 'hidden',
        p: { xs: 2, sm: 4 },
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <Box sx={{ width: '100%', maxWidth: '1400px' }}>
        <Typography variant="h4" component="h1" fontWeight="bold" sx={{ mb: 4 }}>
          Analytics Dashboard
        </Typography>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={3}>
            <StatCard
              title="Total Donations"
              value="$125,000"
              icon={<AttachMoney />}
              color="success"
              change={12.5}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <StatCard
              title="Active Campaigns"
              value="45"
              icon={<Campaign />}
              color="primary"
              change={8.2}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <StatCard
              title="Total Users"
              value="1,250"
              icon={<People />}
              color="secondary"
              change={-2.1}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <StatCard
              title="Conversion Rate"
              value="15.5%"
              icon={<TrendingUp />}
              color="info"
              change={5.3}
            />
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Donation Trends
                </Typography>
                <Box sx={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="body1" color="text.secondary">
                    Chart will be implemented here
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Top Campaigns
                </Typography>
                <Box sx={{ mt: 2 }}>
                  {[1, 2, 3, 4, 5].map((item) => (
                    <Box key={item} sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="body2">
                        Campaign {item}
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        ${(10000 - item * 1000).toLocaleString()}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default AnalyticsPage;