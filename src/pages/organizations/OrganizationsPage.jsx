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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
} from '@mui/material';
import {
  Add,
  Search,
  Business,
  MoreVert,
  Edit,
  Delete,
  Check,
  Close,
  Visibility,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '../../contexts/AuthContext';
import { useApi, useAsyncAction } from '../../hooks/useApi';
import { organizationService } from '../../services/organizationService';
import { formatDate } from '../../utils/formatters';
import { ORGANIZATION_STATUS, USER_ROLES } from '../../utils/constants';
import StatusChip from '../../components/common/StatusChip';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

const ESTADOS = [
  { value: 'PENDIENTE', label: 'Pendiente' },
  { value: 'APROBADA', label: 'Aprobada' },
  { value: 'RECHAZADA', label: 'Rechazada' },
  // Agrega más si tu backend los soporta
];

const validationSchema = yup.object({
  nombre: yup.string().required('Name is required'),
  descripcion: yup.string().required('Description is required'),
  estado: yup.string().oneOf(ESTADOS.map(e => e.value)),
});

const OrganizationsPage = () => {
  const { user, hasRole } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [detailsOrg, setDetailsOrg] = useState(null);

  const { data: organizations, loading, error, refetch } = useApi(
    () => organizationService.getOrganizations({ search: searchTerm }),
    [searchTerm]
  );

  const { execute: createOrganization, loading: creating } = useAsyncAction();
  const { execute: updateOrganization, loading: updating } = useAsyncAction();
  const { execute: deleteOrganization } = useAsyncAction();

  const formik = useFormik({
    initialValues: {
      nombre: '',
      descripcion: '',
      estado: 'PENDIENTE',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        if (editingOrg) {
          await updateOrganization(async () => {
            await organizationService.updateOrganization(editingOrg.id, {
              nombre: values.nombre,
              descripcion: values.descripcion,
              estado: values.estado,
              owner_id: editingOrg.owner_id,
            });
          });
        } else {
          await createOrganization(async () => {
            await organizationService.createOrganization({
              nombre: values.nombre,
              descripcion: values.descripcion,
              estado: 'PENDIENTE',
              owner_id: user.id,
            });
          });
        }
        handleCloseDialog();
        refetch();
      } catch (error) {
        console.error('Error saving organization:', error);
      }
    },
  });

  const handleOpenDialog = (org = null) => {
    setEditingOrg(org);
    if (org) {
      formik.setValues({
        nombre: org.nombre || '',
        descripcion: org.descripcion || '',
        estado: org.estado || 'PENDIENTE',
      });
    } else {
      formik.setValues({
        nombre: '',
        descripcion: '',
        estado: 'PENDIENTE',
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingOrg(null);
    formik.resetForm();
  };

  const handleMenuClick = (event, org) => {
    setAnchorEl(event.currentTarget);
    setSelectedOrg(org);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedOrg(null);
  };

  const handleStatusUpdate = async (status) => {
    try {
      await organizationService.updateOrganizationStatus(selectedOrg.id, status);
      refetch();
      handleMenuClose();
    } catch (error) {
      console.error('Error updating organization status:', error);
    }
  };

  const handleDelete = async (orgToDelete = null) => {
    const org = orgToDelete || selectedOrg;
    if (window.confirm('Are you sure you want to delete this organization?')) {
      try {
        await deleteOrganization(async () => {
          await organizationService.deleteOrganization(org.id);
        });
        refetch();
      } catch (error) {
        console.error('Error deleting organization:', error);
      }
    }
    handleMenuClose();
    setDetailsOrg(null);
  };

  const OrganizationCard = ({ organization }) => (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
              <Business />
            </Avatar>
            <Box>
              <Typography variant="h6" component="h3">
                {organization.nombre}
              </Typography>
              <StatusChip status={organization.estado} size="small" />
            </Box>
          </Box>
          <IconButton 
            size="small" 
            onClick={(e) => handleMenuClick(e, organization)}
          >
            <MoreVert />
          </IconButton>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {organization.descripcion?.substring(0, 120)}...
        </Typography>

        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" display="block">
            Address: {organization.direccion}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            Phone: {organization.telefono}
          </Typography>
          {organization.sitioWeb && (
            <Typography variant="caption" color="text.secondary" display="block">
              Website: {organization.sitioWeb}
            </Typography>
          )}
        </Box>

        <Typography variant="caption" color="text.secondary">
          Created: {formatDate(organization.fechaCreacion)}
        </Typography>
      </CardContent>

      <CardActions>
        <Button size="small" startIcon={<Visibility />} onClick={() => setDetailsOrg(organization)}>
          View Details
        </Button>
        {(hasRole(USER_ROLES.ADMIN) || user?.id === organization.propietario) && (
          <Button 
            size="small" 
            startIcon={<Edit />}
            onClick={() => handleOpenDialog(organization)}
          >
            Edit
          </Button>
        )}
      </CardActions>
    </Card>
  );

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Organizations
        </Typography>
        
        {hasRole(USER_ROLES.ORGANIZATION_OWNER) && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
          >
            Add Organization
          </Button>
        )}
      </Box>

      {/* Search */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            fullWidth
            placeholder="Search organizations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
          />
        </CardContent>
      </Card>

      {/* Organizations Grid */}
      <Grid container spacing={3}>
        {organizations?.map((organization) => (
          <Grid item xs={12} md={6} lg={4} key={organization.id}>
            <OrganizationCard organization={organization} />
          </Grid>
        ))}
      </Grid>

      {organizations?.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No organizations found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {hasRole(USER_ROLES.ORGANIZATION_OWNER) ? 
              'Create your first organization to get started!' : 
              'Check back later for new organizations.'}
          </Typography>
        </Box>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingOrg ? 'Edit Organization' : 'Create New Organization'}
        </DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent>
            <TextField
              fullWidth
              id="nombre"
              name="nombre"
              label="Name"
              value={formik.values.nombre}
              onChange={formik.handleChange}
              error={formik.touched.nombre && Boolean(formik.errors.nombre)}
              helperText={formik.touched.nombre && formik.errors.nombre}
              margin="normal"
            />
            <TextField
              fullWidth
              id="descripcion"
              name="descripcion"
              label="Description"
              multiline
              rows={4}
              value={formik.values.descripcion}
              onChange={formik.handleChange}
              error={formik.touched.descripcion && Boolean(formik.errors.descripcion)}
              helperText={formik.touched.descripcion && formik.errors.descripcion}
              margin="normal"
            />
            {editingOrg && (
              <TextField
                select
                fullWidth
                id="estado"
                name="estado"
                label="Estado"
                value={formik.values.estado}
                onChange={formik.handleChange}
                margin="normal"
              >
                {ESTADOS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button 
              type="submit" 
              variant="contained"
              disabled={creating || updating}
            >
              {creating || updating ? 'Saving...' : (editingOrg ? 'Update' : 'Create')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={!!detailsOrg} onClose={() => setDetailsOrg(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Organization Details</DialogTitle>
        <DialogContent dividers>
          {detailsOrg && (
            <>
              <Typography variant="h6">{detailsOrg.nombre}</Typography>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                Estado: <StatusChip status={detailsOrg.estado} size="small" />
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>{detailsOrg.descripcion}</Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Address: {detailsOrg.direccion}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Phone: {detailsOrg.telefono}
              </Typography>
              {detailsOrg.sitioWeb && (
                <Typography variant="caption" color="text.secondary" display="block">
                  Website: {detailsOrg.sitioWeb}
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary" display="block">
                Created: {formatDate(detailsOrg.fechaCreacion)}
              </Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Edit />}
            onClick={() => {
              handleOpenDialog(detailsOrg);
              setDetailsOrg(null);
            }}
          >
            Editar
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={<Delete />}
            onClick={() => handleDelete(detailsOrg)}
          >
            Eliminar
          </Button>
          <Button onClick={() => setDetailsOrg(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {
          setDetailsOrg(selectedOrg);
          handleMenuClose();
        }}>
          <Visibility sx={{ mr: 2 }} />
          View Details
        </MenuItem>
        {hasRole(USER_ROLES.ADMIN) && (
          <>
            {selectedOrg?.estado === ORGANIZATION_STATUS.PENDING && (
              <>
                <MenuItem onClick={() => handleStatusUpdate(ORGANIZATION_STATUS.APPROVED)}>
                  <Check sx={{ mr: 2 }} />
                  Approve
                </MenuItem>
                <MenuItem onClick={() => handleStatusUpdate(ORGANIZATION_STATUS.REJECTED)}>
                  <Close sx={{ mr: 2 }} />
                  Reject
                </MenuItem>
              </>
            )}
            {selectedOrg?.estado === ORGANIZATION_STATUS.APPROVED && (
              <MenuItem onClick={() => handleStatusUpdate(ORGANIZATION_STATUS.SUSPENDED)}>
                <Close sx={{ mr: 2 }} />
                Suspend
              </MenuItem>
            )}
          </>
        )}
        {(hasRole(USER_ROLES.ADMIN) || user?.id === selectedOrg?.propietario) && (
          <>
            <MenuItem onClick={() => handleOpenDialog(selectedOrg)}>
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

export default OrganizationsPage;