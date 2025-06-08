import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  LinearProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Tab,
  Tabs,
} from '@mui/material';
import {
  Share,
  Favorite,
  Edit,
  VolunteerActivism,
  Person,
  Business,
  CalendarToday,
  TrendingUp,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useApi, useAsyncAction } from '../../hooks/useApi';
import { campaignService } from '../../services/campaignService';
import { donationService } from '../../services/donationService';
import { formatCurrency, formatDate, formatPercentage } from '../../utils/formatters';
import { DONATION_TYPES, USER_ROLES } from '../../utils/constants';
import StatusChip from '../../components/common/StatusChip';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

const CampaignDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const [donationDialogOpen, setDonationDialogOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [donationForm, setDonationForm] = useState({
    tipo: DONATION_TYPES.MONETARY,
    cantidad: '',
    descripcion: '',
  });

  const { data: campaign, loading, error, refetch } = useApi(
    () => campaignService.getCampaignById(id),
    [id]
  );

  const { data: donations, loading: donationsLoading } = useApi(
    () => campaignService.getCampaignDonations(id),
    [id]
  );

  const { execute: submitDonation, loading: submitting } = useAsyncAction();

  const progress = campaign?.meta?.objetivo 
    ? (campaign.recaudacionActual / campaign.meta.objetivo) * 100 
    : 0;

  const handleDonationSubmit = async () => {
    try {
      await submitDonation(async () => {
        await donationService.createDonation({
          ...donationForm,
          campaniaId: id,
          usuarioId: user.id,
        });
      });
      setDonationDialogOpen(false);
      setDonationForm({ tipo: DONATION_TYPES.MONETARY, cantidad: '', descripcion: '' });
      refetch();
    } catch (error) {
      console.error('Error creating donation:', error);
    }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/campaigns/${id}`;
    navigator.clipboard.writeText(url);
    // Show success message
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;
  if (!campaign) return <ErrorMessage message="Campaign not found" />;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" component="h1" fontWeight="bold" sx={{ mb: 1 }}>
              {campaign.titulo}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <StatusChip status={campaign.estado} />
              <Typography variant="body2" color="text.secondary">
                <Business sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'text-bottom' }} />
                {campaign.organizacion?.nombre}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <CalendarToday sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'text-bottom' }} />
                Created {formatDate(campaign.fechaCreacion)}
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<Share />}
              onClick={handleShare}
            >
              Share
            </Button>
            {(hasRole(USER_ROLES.ADMIN) || user?.id === campaign.organizacion?.propietario) && (
              <Button
                variant="outlined"
                startIcon={<Edit />}
                onClick={() => navigate(`/campaigns/edit/${id}`)}
              >
                Edit
              </Button>
            )}
            <Button
              variant="contained"
              startIcon={<VolunteerActivism />}
              onClick={() => setDonationDialogOpen(true)}
              disabled={campaign.estado !== 'ACTIVA'}
            >
              Donate Now
            </Button>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid item xs={12} md={8}>
          {/* Progress Card */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Campaign Progress
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="h4" fontWeight="bold" color="primary">
                    {formatCurrency(campaign.recaudacionActual)}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {formatPercentage(campaign.recaudacionActual, campaign.meta?.objetivo)}
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={Math.min(progress, 100)}
                  sx={{ height: 12, borderRadius: 6, mb: 1 }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    {donations?.length || 0} donations
                  </Typography>
                  {campaign.meta?.objetivo && (
                    <Typography variant="body2" color="text.secondary">
                      Goal: {formatCurrency(campaign.meta.objetivo)}
                    </Typography>
                  )}
                </Box>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" fontWeight="bold">
                      {donations?.filter(d => d.tipo === DONATION_TYPES.MONETARY).length || 0}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Monetary
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" fontWeight="bold">
                      {donations?.filter(d => d.tipo === DONATION_TYPES.MATERIAL).length || 0}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Material
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" fontWeight="bold">
                      {donations?.filter(d => d.tipo === DONATION_TYPES.VOLUNTEER).length || 0}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Volunteer
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Card>
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
              <Tab label="Description" />
              <Tab label="Updates" />
              <Tab label="Donations" />
            </Tabs>
            
            <TabPanel value={tabValue} index={0}>
              <CardContent>
                <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                  {campaign.descripcion}
                </Typography>
                
                {campaign.meta?.items && (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="h6" gutterBottom>
                      Items Needed
                    </Typography>
                    <List>
                      {campaign.meta.items.map((item, index) => (
                        <ListItem key={index}>
                          <ListItemText
                            primary={item.nombre}
                            secondary={`Quantity: ${item.cantidad} | ${item.descripcion}`}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}
              </CardContent>
            </TabPanel>
            
            <TabPanel value={tabValue} index={1}>
              <CardContent>
                <Typography variant="body1" color="text.secondary">
                  No updates yet.
                </Typography>
              </CardContent>
            </TabPanel>
            
            <TabPanel value={tabValue} index={2}>
              <CardContent>
                {donationsLoading ? (
                  <LoadingSpinner />
                ) : (
                  <List>
                    {donations?.map((donation) => (
                      <React.Fragment key={donation.id}>
                        <ListItem>
                          <ListItemAvatar>
                            <Avatar>
                              <Person />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body1">
                                  {donation.usuario?.nombre || 'Anonymous'}
                                </Typography>
                                <Typography variant="body1" fontWeight="bold">
                                  {donation.tipo === DONATION_TYPES.MONETARY 
                                    ? formatCurrency(donation.cantidad)
                                    : `${donation.cantidad} items`
                                  }
                                </Typography>
                              </Box>
                            }
                            secondary={
                              <Box>
                                <Typography variant="body2" color="text.secondary">
                                  {donation.descripcion}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {formatDate(donation.fechaCreacion)} • {donation.tipo}
                                </Typography>
                              </Box>
                            }
                          />
                        </ListItem>
                        <Divider />
                      </React.Fragment>
                    ))}
                  </List>
                )}
              </CardContent>
            </TabPanel>
          </Card>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Organization
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ mr: 2 }}>
                  <Business />
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {campaign.organizacion?.nombre}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {campaign.organizacion?.descripcion}
                  </Typography>
                </Box>
              </Box>

              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate(`/organizations/${campaign.organizacion?.id}`)}
                sx={{ mt: 2 }}
              >
                View Organization
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Donation Dialog */}
      <Dialog 
        open={donationDialogOpen} 
        onClose={() => setDonationDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Make a Donation</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Donation Type</InputLabel>
              <Select
                value={donationForm.tipo}
                label="Donation Type"
                onChange={(e) => setDonationForm(prev => ({ ...prev, tipo: e.target.value }))}
              >
                <MenuItem value={DONATION_TYPES.MONETARY}>Monetary</MenuItem>
                <MenuItem value={DONATION_TYPES.MATERIAL}>Material</MenuItem>
                <MenuItem value={DONATION_TYPES.VOLUNTEER}>Volunteer Time</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label={donationForm.tipo === DONATION_TYPES.MONETARY ? "Amount" : "Quantity"}
              type="number"
              value={donationForm.cantidad}
              onChange={(e) => setDonationForm(prev => ({ ...prev, cantidad: e.target.value }))}
              sx={{ mb: 3 }}
            />

            <TextField
              fullWidth
              label="Description (Optional)"
              multiline
              rows={3}
              value={donationForm.descripcion}
              onChange={(e) => setDonationForm(prev => ({ ...prev, descripcion: e.target.value }))}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDonationDialogOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleDonationSubmit}
            variant="contained"
            disabled={submitting || !donationForm.cantidad}
          >
            {submitting ? 'Processing...' : 'Donate'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Custom TabPanel component
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      {...other}
    >
      {value === index && children}
    </div>
  );
}

export default CampaignDetailPage;