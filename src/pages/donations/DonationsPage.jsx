import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Grid,
  Chip,
  IconButton,
  Menu,
} from '@mui/material';
import {
  Search,
  FilterList,
  Download,
  MoreVert,
  Visibility,
  Edit,
  Delete,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useApi, useAsyncAction } from '../../hooks/useApi';
import { donationService } from '../../services/donationService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DONATION_STATUS, DONATION_TYPES, USER_ROLES } from '../../utils/constants';
import StatusChip from '../../components/common/StatusChip';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

const DonationsPage = () => {
  const { user, hasRole } = useAuth();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    type: '',
  });
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedDonation, setSelectedDonation] = useState(null);

  const { data: donations, loading, error, refetch } = useApi(
    () => {
      if (hasRole(USER_ROLES.ADMIN)) {
        return donationService.getAllDonations(filters);
      } else if (hasRole(USER_ROLES.ORGANIZATION_OWNER)) {
        return donationService.getOrganizationDonations(user.organizacionId);
      } else {
        return donationService.getUserDonations(user.id);
      }
    },
    [filters, user]
  );

  const { execute: exportDonations } = useAsyncAction();

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPage(0);
  };

  const handleMenuClick = (event, donation) => {
    setAnchorEl(event.currentTarget);
    setSelectedDonation(donation);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedDonation(null);
  };

  const handleExport = async () => {
    try {
      await exportDonations(async () => {
        const blob = await donationService.exportDonations(filters);
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `donations-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      });
    } catch (error) {
      console.error('Error exporting donations:', error);
    }
  };

  const handleStatusUpdate = async (status) => {
    try {
      await donationService.updateDonationStatus(selectedDonation.id, status);
      refetch();
      handleMenuClose();
    } catch (error) {
      console.error('Error updating donation status:', error);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;

  const paginatedDonations = donations?.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  ) || [];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Donations
        </Typography>
        
        {hasRole(USER_ROLES.ADMIN) && (
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExport}
          >
            Export
          </Button>
        )}
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Total Amount
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {formatCurrency(
                  donations
                    ?.filter(d => d.tipo === DONATION_TYPES.MONETARY && d.estado === DONATION_STATUS.CONFIRMED)
                    ?.reduce((sum, d) => sum + d.cantidad, 0) || 0
                )}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="secondary">
                Total Donations
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {donations?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="success.main">
                Confirmed
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {donations?.filter(d => d.estado === DONATION_STATUS.CONFIRMED)?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="warning.main">
                Pending
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {donations?.filter(d => d.estado === DONATION_STATUS.PENDING)?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search donations..."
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
                  {Object.values(DONATION_STATUS).map(status => (
                    <MenuItem key={status} value={status}>{status}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={filters.type}
                  label="Type"
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  {Object.values(DONATION_TYPES).map(type => (
                    <MenuItem key={type} value={type}>{type}</MenuItem>
                  ))}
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

      {/* Donations Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Donor</TableCell>
                <TableCell>Campaign</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Amount/Quantity</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedDonations.map((donation) => (
                <TableRow key={donation.id} hover>
                  <TableCell>
                    {formatDate(donation.fechaCreacion)}
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {donation.usuario?.nombre || 'Anonymous'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {donation.usuario?.email}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {donation.campania?.titulo}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={donation.tipo} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {donation.tipo === DONATION_TYPES.MONETARY 
                        ? formatCurrency(donation.cantidad)
                        : `${donation.cantidad} items`
                      }
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <StatusChip status={donation.estado} />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      onClick={(e) => handleMenuClick(e, donation)}
                      size="small"
                    >
                      <MoreVert />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={donations?.length || 0}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose}>
          <Visibility sx={{ mr: 2 }} />
          View Details
        </MenuItem>
        {hasRole(USER_ROLES.ADMIN) && (
          <>
            <MenuItem onClick={() => handleStatusUpdate(DONATION_STATUS.CONFIRMED)}>
              <Edit sx={{ mr: 2 }} />
              Mark as Confirmed
            </MenuItem>
            <MenuItem onClick={() => handleStatusUpdate(DONATION_STATUS.REJECTED)}>
              <Delete sx={{ mr: 2 }} />
              Mark as Rejected
            </MenuItem>
          </>
        )}
      </Menu>
    </Box>
  );
};

export default DonationsPage;