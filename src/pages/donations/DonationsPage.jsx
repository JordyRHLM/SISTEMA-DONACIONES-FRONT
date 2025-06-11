import React, { useState, useEffect } from 'react';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search,
  MoreVert,
  Visibility,
  Edit,
  Delete,
  Add,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useApi, useAsyncAction } from '../../hooks/useApi';
import { donationService } from '../../services/donationService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DONATION_STATUS, DONATION_TYPES, USER_ROLES } from '../../utils/constants';
import StatusChip from '../../components/common/StatusChip';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { useAuth } from '../../contexts/AuthContext';
import { useFormik } from 'formik';
import * as yup from 'yup';
// Importa tus servicios para usuarios, campañas y organizaciones
import { userService } from '../../services/userService';
import { campaignService } from '../../services/campaignService';
import { organizationService } from '../../services/organizationService';

const validationSchema = yup.object({
  tipo: yup.string().required('Tipo requerido'),
  monto: yup.number().when('tipo', {
    is: 'DINERO',
    then: yup.number().required('Monto requerido').min(0.01, 'Debe ser mayor a 0'),
    otherwise: yup.number().notRequired(),
  }),
  items: yup.string().when('tipo', {
    is: 'ESPECIE',
    then: yup.string().required('Items requeridos'),
    otherwise: yup.string().notRequired(),
  }),
  usuarioId: yup.number().required('Usuario requerido'),
  campaniaId: yup.number().required('Campaña requerida'),
  organizacionId: yup.number().required('Organización requerida'),
  isAnonima: yup.boolean(),
});

const DonationsPage = () => {
  const navigate = useNavigate();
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
  const [detailsDonation, setDetailsDonation] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDonation, setEditingDonation] = useState(null);

  // Para selects automáticos
  const [usuarios, setUsuarios] = useState([]);
  const [campanias, setCampanias] = useState([]);
  const [organizaciones, setOrganizaciones] = useState([]);

  const { data: donations, loading, error, refetch } = useApi(
    async () => {
      return await donationService.getAllDonations(filters);
    },
    [filters]
  );

  const { execute: deleteDonation } = useAsyncAction();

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

  const handleEdit = (donation) => {
    setDetailsDonation(null);
    setEditingDonation(donation);
    setDialogOpen(true);
    handleMenuClose();
  };

  const handleDelete = async (donation) => {
    if (window.confirm('¿Seguro que deseas eliminar esta donación?')) {
      try {
        await deleteDonation(async () => {
          await donationService.deleteDonation(donation.id);
        });
        refetch();
        setDetailsDonation(null);
      } catch (error) {
        console.error('Error deleting donation:', error);
      }
    }
    handleMenuClose();
  };

  // Cargar opciones al abrir el diálogo
  useEffect(() => {
    if (dialogOpen) {
      if (user && user.isAdmin) {
        userService.getAllUsers().then(setUsuarios);
      } else if (user) {
        setUsuarios([user]);
      }
      campaignService.getAllCampaigns().then(setCampanias);
      organizationService.getOrganizations().then(setOrganizaciones);
    }
  }, [dialogOpen, user]);

  // Formik para crear/editar
  const formik = useFormik({
    initialValues: {
      tipo: 'DINERO',
      monto: '',
      items: '',
      usuarioId: '',
      campaniaId: '',
      organizacionId: '',
      isAnonima: false,
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        if (editingDonation) {
          await donationService.updateDonation(editingDonation.id, values);
        } else {
          await donationService.createDonation(values);
        }
        setDialogOpen(false);
        setEditingDonation(null);
        refetch();
      } catch (error) {
        alert('Error al guardar donación');
      }
    },
  });

  // Abrir diálogo para crear/editar
  const handleOpenDialog = (donation = null) => {
    setEditingDonation(donation);
    if (donation) {
      formik.setValues({
        tipo: donation.tipo,
        monto: donation.monto || '',
        items: donation.items || '',
        usuarioId: donation.usuario?.id || '',
        campaniaId: donation.campania?.id || '',
        organizacionId: donation.organizacion?.id || '',
        isAnonima: donation.isAnonima || false,
      });
    } else {
      formik.resetForm();
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingDonation(null);
    formik.resetForm();
  };

  if (loading) return <LoadingSpinner />;
  
  if (error) {
    return (
      <ErrorMessage 
        message={
          error.response?.data?.message ||
          error.message ||
          "Error al cargar donaciones"
        }
        onRetry={refetch}
      />
    );
  }

  // No filtramos por usuario ni rol, mostramos todas
  const paginatedDonations = (donations || []).slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Donaciones</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Crear Donación
        </Button>
      </Box>

      {/* Filtros */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Buscar donaciones..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1 }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Estado</InputLabel>
                <Select
                  value={filters.status}
                  label="Estado"
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <MenuItem value="">Todos</MenuItem>
                  {Object.values(DONATION_STATUS).map(status => (
                    <MenuItem key={status} value={status}>{status}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Tipo</InputLabel>
                <Select
                  value={filters.type}
                  label="Tipo"
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                >
                  <MenuItem value="">Todos</MenuItem>
                  {Object.values(DONATION_TYPES).map(type => (
                    <MenuItem key={type} value={type}>{type}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabla de donaciones */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Fecha</TableCell>
                <TableCell>Donante</TableCell>
                <TableCell>Campaña</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Cantidad</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedDonations.map((donation) => (
                <TableRow key={donation.id}>
                  <TableCell>{formatDate(donation.fechaCreacion)}</TableCell>
                  <TableCell>{donation.usuario?.nombre || 'Anónimo'}</TableCell>
                  <TableCell>{donation.campania?.titulo}</TableCell>
                  <TableCell>
                    <Chip label={donation.tipo} size="small" />
                  </TableCell>
                  <TableCell>
                    {donation.tipo === DONATION_TYPES.MONETARY 
                      ? formatCurrency(donation.cantidad)
                      : `${donation.cantidad} unidades`
                    }
                  </TableCell>
                  <TableCell>
                    <StatusChip status={donation.estado} />
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={(e) => handleMenuClick(e, donation)}>
                      <MoreVert />
                    </IconButton>
                    <Button
                      size="small"
                      startIcon={<Visibility />}
                      onClick={() => setDetailsDonation(donation)}
                      sx={{ ml: 1 }}
                    >
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={donations ? donations.length : 0}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Card>

      {/* Menú de acciones */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {
          setDetailsDonation(selectedDonation);
          handleMenuClose();
        }}>
          <Visibility sx={{ mr: 1 }} /> View Details
        </MenuItem>
        {/* Mostrar SIEMPRE los botones Editar y Eliminar */}
        <MenuItem onClick={() => handleEdit(selectedDonation)}>
          <Edit sx={{ mr: 1 }} /> Editar
        </MenuItem>
        <MenuItem onClick={() => handleDelete(selectedDonation)} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} /> Eliminar
        </MenuItem>
      </Menu>

      {/* Details Dialog */}
      <Dialog open={!!detailsDonation} onClose={() => setDetailsDonation(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Detalles de la Donación</DialogTitle>
        <DialogContent dividers>
          {detailsDonation && (
            <>
              <Typography variant="h6" gutterBottom>
                {detailsDonation.campania?.titulo || 'Sin campaña'}
              </Typography>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                Estado: <StatusChip status={detailsDonation.estado} size="small" />
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                {detailsDonation.descripcion || 'Sin descripción'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Donante: {detailsDonation.usuario?.nombre || 'Anónimo'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Tipo: {detailsDonation.tipo}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Cantidad: {detailsDonation.tipo === DONATION_TYPES.MONETARY
                  ? formatCurrency(detailsDonation.cantidad)
                  : `${detailsDonation.cantidad} unidades`}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Fecha: {formatDate(detailsDonation.fechaCreacion)}
              </Typography>
              {detailsDonation.organizacion?.nombre && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Organización: {detailsDonation.organizacion.nombre}
                </Typography>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions>
          {/* Mostrar SIEMPRE los botones Editar y Eliminar */}
          <Button
            variant="contained"
            color="primary"
            startIcon={<Edit />}
            onClick={() => handleEdit(detailsDonation)}
          >
            Editar
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={<Delete />}
            onClick={() => handleDelete(detailsDonation)}
          >
            Eliminar
          </Button>
          <Button onClick={() => setDetailsDonation(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Crear/Editar */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingDonation ? 'Editar Donación' : 'Crear Donación'}
        </DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent>
            <FormControl fullWidth margin="normal">
              <InputLabel>Tipo</InputLabel>
              <Select
                name="tipo"
                value={formik.values.tipo}
                onChange={formik.handleChange}
                label="Tipo"
              >
                <MenuItem value="DINERO">Dinero</MenuItem>
                <MenuItem value="ESPECIE">Especie</MenuItem>
              </Select>
            </FormControl>
            {formik.values.tipo === 'DINERO' ? (
              <TextField
                fullWidth
                margin="normal"
                name="monto"
                label="Monto"
                type="number"
                value={formik.values.monto}
                onChange={formik.handleChange}
                error={formik.touched.monto && Boolean(formik.errors.monto)}
                helperText={formik.touched.monto && formik.errors.monto}
              />
            ) : (
              <TextField
                fullWidth
                margin="normal"
                name="items"
                label="Items"
                value={formik.values.items}
                onChange={formik.handleChange}
                error={formik.touched.items && Boolean(formik.errors.items)}
                helperText={formik.touched.items && formik.errors.items}
              />
            )}
            <FormControl fullWidth margin="normal">
              <InputLabel>Usuario</InputLabel>
              <Select
                name="usuarioId"
                value={formik.values.usuarioId}
                onChange={formik.handleChange}
                label="Usuario"
              >
                {usuarios.map(u => (
                  <MenuItem key={u.id} value={u.id}>{u.nombre}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth margin="normal">
              <InputLabel>Campaña</InputLabel>
              <Select
                name="campaniaId"
                value={formik.values.campaniaId}
                onChange={formik.handleChange}
                label="Campaña"
              >
                {campanias.map(c => (
                  <MenuItem key={c.id} value={c.id}>{c.titulo}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth margin="normal">
              <InputLabel>Organización</InputLabel>
              <Select
                name="organizacionId"
                value={formik.values.organizacionId}
                onChange={formik.handleChange}
                label="Organización"
              >
                {organizaciones.map(o => (
                  <MenuItem key={o.id} value={o.id}>{o.nombre}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl margin="normal">
              <label>
                <input
                  type="checkbox"
                  name="isAnonima"
                  checked={formik.values.isAnonima}
                  onChange={formik.handleChange}
                />
                {' '}Donación Anónima
              </label>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancelar</Button>
            <Button type="submit" variant="contained">
              {editingDonation ? 'Actualizar' : 'Crear'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default DonationsPage;