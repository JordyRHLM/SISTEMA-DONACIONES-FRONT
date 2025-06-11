import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  LinearProgress,
  IconButton,
  Menu,
  Chip
} from '@mui/material';
import {
  Add,
  Search,
  FilterList,
  MoreVert,
  Edit,
  Delete,
  Share,
  Visibility,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useApi } from '../../hooks/useApi';
import { campaignService } from '../../services/campaignService';
import { formatCurrency, formatDate, formatPercentage } from '../../utils/formatters';
import { CAMPAIGN_STATUS, USER_ROLES } from '../../utils/constants';
import StatusChip from '../../components/common/StatusChip';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

const CampaignsPage = () => {
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    organizacion: '',
  });
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  const { data: campaigns, loading, error, refetch } = useApi(
    () => campaignService.getCampaigns(filters),
    [filters]
  );

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleMenuClick = (event, campaign) => {
    setAnchorEl(event.currentTarget);
    setSelectedCampaign(campaign);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedCampaign(null);
  };

  const handleEdit = () => {
    navigate(`/campaigns/edit/${selectedCampaign.id}`);
    handleMenuClose();
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this campaign?')) {
      try {
        await campaignService.deleteCampaign(selectedCampaign.id);
        refetch();
      } catch (error) {
        console.error('Error deleting campaign:', error);
      }
    }
    handleMenuClose();
  };

  const handleShare = () => {
    const url = `${window.location.origin}/campaigns/${selectedCampaign.id}`;
    navigator.clipboard.writeText(url);
    // Show success message
    handleMenuClose();
  };

  const CampaignCard = ({ campaign }) => {
    const progress = campaign.meta?.objetivo 
      ? (campaign.recaudacionActual / campaign.meta.objetivo) * 100 
      : 0;

    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Typography variant="h6" component="h3" sx={{ flexGrow: 1, pr: 1 }}>
              {campaign.titulo}
            </Typography>
            <IconButton 
              size="small" 
              onClick={(e) => handleMenuClick(e, campaign)}
              sx={{ ml: 1 }}
            >
              <MoreVert />
            </IconButton>
          </Box>

          <Chip 
            label={campaign.estado} 
            color="success" 
            size="small"
            sx={{ mb: 2 }}
          />

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {campaign.descripcion?.substring(0, 120)}...
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Progress
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formatPercentage(campaign.recaudacionActual, campaign.meta?.objetivo)}
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={Math.min(progress, 100)}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2">
              Raised: <strong>{formatCurrency(campaign.recaudacionActual)}</strong>
            </Typography>
            {campaign.meta?.objetivo && (
              <Typography variant="body2" color="text.secondary">
                Goal: {formatCurrency(campaign.meta.objetivo)}
              </Typography>
            )}
          </Box>
            
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Created: {formatDate(campaign.createdAt)}
          </Typography>
        </CardContent>

        <CardActions>
          <Button 
            size="small" 
            startIcon={<Visibility />}
            onClick={() => navigate(`/campaigns/${campaign.id}`)}
          >
            View Details
          </Button>
          {campaign.estado === CAMPAIGN_STATUS.ACTIVE && (
            <Button size="small" variant="contained">
              Donate
            </Button>
          )}
        </CardActions>
      </Card>
    );
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Campaigns
        </Typography>
        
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

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search campaigns..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status}
                  label="Status"
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  {Object.values(CAMPAIGN_STATUS).map(status => (
                    <MenuItem key={status} value={status}>{status}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Organization</InputLabel>
                <Select
                  value={filters.organizacion}
                  label="Organization"
                  onChange={(e) => handleFilterChange('organizacion', e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  {/* Add organization options */}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterList />}
                sx={{ height: 56 }}
              >
                Filter
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Campaigns Grid */}
      <Grid container spacing={3}>
        {campaigns?.map((campaign) => (
          <Grid item xs={12} md={6} lg={4} key={campaign.id}>
            <CampaignCard campaign={campaign} />
          </Grid>
        ))}
      </Grid>

      {campaigns?.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No campaigns found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {hasRole(USER_ROLES.ORGANIZATION_OWNER) ? 
              'Create your first campaign to get started!' : 
              'Check back later for new campaigns.'}
          </Typography>
        </Box>
      )}

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => navigate(`/campaigns/${selectedCampaign?.id}`)}>
          <Visibility sx={{ mr: 2 }} />
          View Details
        </MenuItem>
        <MenuItem onClick={handleShare}>
          <Share sx={{ mr: 2 }} />
          Share
        </MenuItem>
        {(hasRole(USER_ROLES.ADMIN) || user?.id === selectedCampaign?.organizacion?.propietario) && (
          <>
            <MenuItem onClick={handleEdit}>
              <Edit sx={{ mr: 2 }} />
              Edit
            </MenuItem>
            <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
              <Delete sx={{ mr: 2 }} />
              Delete
            </MenuItem>
          </>
        )}
      </Menu>
    </Box>
  );
};

export default CampaignsPage;