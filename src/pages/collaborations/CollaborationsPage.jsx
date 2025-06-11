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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Chip,
  IconButton,
  Menu,
} from '@mui/material';
import {
  Add,
  MoreVert,
  Edit,
  Delete,
  PersonAdd,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '../../contexts/AuthContext';
import { useApi, useAsyncAction } from '../../hooks/useApi';
import { collaborationService } from '../../services/collaborationService';
import { formatDate } from '../../utils/formatters';
import { COLLABORATION_ROLES, USER_ROLES } from '../../utils/constants';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

const validationSchema = yup.object({
  usuarioId: yup
    .string('Select a user')
    .required('User is required'),
  campaniaId: yup
    .string('Select a campaign')
    .required('Campaign is required'),
  rol: yup
    .string('Select a role')
    .oneOf(Object.values(COLLABORATION_ROLES), 'Invalid role')
    .required('Role is required'),
  descripcion: yup
    .string('Enter description')
    .min(10, 'Description should be at least 10 characters'),
});

const CollaborationsPage = () => {
  const { user, hasRole } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCollab, setEditingCollab] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedCollab, setSelectedCollab] = useState(null);

  const { data: collaborations, loading, error, refetch } = useApi(
    () => {
      if (hasRole(USER_ROLES.ADMIN)) {
        return collaborationService.getAllCollaborations();
      } else if (hasRole(USER_ROLES.ORGANIZATION_OWNER)) {
        return collaborationService.getOrganizationCollaborations(user.organizacionId);
      } else {
        return collaborationService.getUserCollaborations(user.id);
      }
    },
    [user]
  );

  const { execute: saveCollaboration, loading: saving } = useAsyncAction();
  const { execute: deleteCollaboration } = useAsyncAction();

  const formik = useFormik({
    initialValues: {
      usuarioId: '',
      campaniaId: '',
      rol: COLLABORATION_ROLES.VOLUNTEER,
      descripcion: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        if (editingCollab) {
          await saveCollaboration(async () => {
            await collaborationService.updateCollaboration(editingCollab.id, values);
          });
        } else {
          await saveCollaboration(async () => {
            await collaborationService.createCollaboration(values);
          });
        }
        
        handleCloseDialog();
        refetch();
      } catch (error) {
        console.error('Error saving collaboration:', error);
      }
    },
  });

  const handleOpenDialog = (collab = null) => {
    setEditingCollab(collab);
    if (collab) {
      formik.setValues(collab);
    } else {
      formik.resetForm();
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingCollab(null);
    formik.resetForm();
  };

  const handleMenuClick = (event, collab) => {
    setAnchorEl(event.currentTarget);
    setSelectedCollab(collab);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedCollab(null);
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to remove this collaboration?')) {
      try {
        await deleteCollaboration(async () => {
          await collaborationService.deleteCollaboration(selectedCollab.id);
        });
        refetch();
      } catch (error) {
        console.error('Error deleting collaboration:', error);
      }
    }
    handleMenuClose();
  };

  const getRoleColor = (role) => {
    switch (role) {
      case COLLABORATION_ROLES.VOLUNTEER:
        return 'primary';
      case COLLABORATION_ROLES.PROMOTER:
        return 'secondary';
      case COLLABORATION_ROLES.HELPER:
        return 'success';
      default:
        return 'default';
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;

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
        {/* Todo el contenido actual, desde el título hasta el menú */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" component="h1" fontWeight="bold">
            Collaborations
          </Typography>
          {hasRole(USER_ROLES.ORGANIZATION_OWNER) && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => handleOpenDialog()}
            >
              Add Collaborator
            </Button>
          )}
        </Box>

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="primary">
                  Total Collaborators
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {collaborations?.length || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="secondary">
                  Volunteers
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {collaborations?.filter(c => c.rol === COLLABORATION_ROLES.VOLUNTEER)?.length || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="success.main">
                  Promoters
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {collaborations?.filter(c => c.rol === COLLABORATION_ROLES.PROMOTER)?.length || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="info.main">
                  Helpers
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {collaborations?.filter(c => c.rol === COLLABORATION_ROLES.HELPER)?.length || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Collaborations Table */}
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Collaborator</TableCell>
                  <TableCell>Campaign</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Date Joined</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {collaborations?.map((collaboration) => (
                  <TableRow key={collaboration.id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {collaboration.usuario?.nombre}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {collaboration.usuario?.email}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {collaboration.campania?.titulo}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={collaboration.rol} 
                        color={getRoleColor(collaboration.rol)}
                        size="small" 
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {collaboration.descripcion || 'No description'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {formatDate(collaboration.fechaCreacion)}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        onClick={(e) => handleMenuClick(e, collaboration)}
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
        </Card>

        {collaborations?.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary">
              No collaborations found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {hasRole(USER_ROLES.ORGANIZATION_OWNER) ? 
                'Add collaborators to your campaigns to get help!' : 
                'Join a campaign to start collaborating.'}
            </Typography>
          </Box>
        )}

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>
            {editingCollab ? 'Edit Collaboration' : 'Add New Collaborator'}
          </DialogTitle>
          <form onSubmit={formik.handleSubmit}>
            <DialogContent>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>User</InputLabel>
                    <Select
                      name="usuarioId"
                      value={formik.values.usuarioId}
                      label="User"
                      onChange={formik.handleChange}
                      error={formik.touched.usuarioId && Boolean(formik.errors.usuarioId)}
                    >
                      {/* Add user options here */}
                      <MenuItem value="1">John Doe</MenuItem>
                      <MenuItem value="2">Jane Smith</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Campaign</InputLabel>
                    <Select
                      name="campaniaId"
                      value={formik.values.campaniaId}
                      label="Campaign"
                      onChange={formik.handleChange}
                      error={formik.touched.campaniaId && Boolean(formik.errors.campaniaId)}
                    >
                      {/* Add campaign options here */}
                      <MenuItem value="1">Food Drive Campaign</MenuItem>
                      <MenuItem value="2">Education Support</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Role</InputLabel>
                    <Select
                      name="rol"
                      value={formik.values.rol}
                      label="Role"
                      onChange={formik.handleChange}
                      error={formik.touched.rol && Boolean(formik.errors.rol)}
                    >
                      {Object.values(COLLABORATION_ROLES).map(role => (
                        <MenuItem key={role} value={role}>{role}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name="descripcion"
                    label="Description (Optional)"
                    multiline
                    rows={3}
                    value={formik.values.descripcion}
                    onChange={formik.handleChange}
                    error={formik.touched.descripcion && Boolean(formik.errors.descripcion)}
                    helperText={formik.touched.descripcion && formik.errors.descripcion}
                  />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>Cancel</Button>
              <Button 
                type="submit" 
                variant="contained"
                disabled={saving}
                startIcon={<PersonAdd />}
              >
                {saving ? 'Saving...' : (editingCollab ? 'Update' : 'Add Collaborator')}
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* Action Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={() => handleOpenDialog(selectedCollab)}>
            <Edit sx={{ mr: 2 }} />
            Edit
          </MenuItem>
          <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
            <Delete sx={{ mr: 2 }} />
            Remove
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
};

export default CollaborationsPage;