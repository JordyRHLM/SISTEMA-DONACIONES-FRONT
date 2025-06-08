import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Avatar,
  Divider,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { Person, Save, Edit } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '../../contexts/AuthContext';
import { useAsyncAction } from '../../hooks/useApi';
import { authService } from '../../services/authService';
import { USER_ROLES } from '../../utils/constants';

const validationSchema = yup.object({
  nombre: yup
    .string('Enter your name')
    .min(2, 'Name should be at least 2 characters')
    .required('Name is required'),
  email: yup
    .string('Enter your email')
    .email('Enter a valid email')
    .required('Email is required'),
  telefono: yup
    .string('Enter your phone number')
    .matches(/^[0-9+\-\s()]+$/, 'Enter a valid phone number')
    .required('Phone number is required'),
});

const ProfilePage = () => {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const { execute: updateProfile, loading, error } = useAsyncAction();

  const formik = useFormik({
    initialValues: {
      nombre: user?.nombre || '',
      email: user?.email || '',
      telefono: user?.telefono || '',
      rol: user?.rol || '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        await updateProfile(async () => {
          await authService.updateProfile(values);
        });
        setEditing(false);
        // Show success message
      } catch (error) {
        console.error('Error updating profile:', error);
      }
    },
  });

  const handleEditToggle = () => {
    if (editing) {
      formik.resetForm();
    }
    setEditing(!editing);
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" fontWeight="bold" sx={{ mb: 4 }}>
        Profile
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Avatar
                sx={{ 
                  width: 120, 
                  height: 120, 
                  margin: '0 auto 16px',
                  bgcolor: 'primary.main',
                  fontSize: '3rem'
                }}
              >
                {user?.nombre?.charAt(0)?.toUpperCase() || <Person />}
              </Avatar>
              
              <Typography variant="h5" fontWeight="bold">
                {user?.nombre}
              </Typography>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {user?.email}
              </Typography>
              
              <Typography 
                variant="body2" 
                sx={{ 
                  px: 2, 
                  py: 0.5, 
                  bgcolor: 'primary.main', 
                  color: 'white', 
                  borderRadius: 1,
                  display: 'inline-block'
                }}
              >
                {user?.rol?.replace('_', ' ')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" fontWeight="bold">
                  Personal Information
                </Typography>
                <Button
                  startIcon={editing ? <Save /> : <Edit />}
                  onClick={editing ? formik.handleSubmit : handleEditToggle}
                  variant={editing ? 'contained' : 'outlined'}
                  disabled={loading}
                >
                  {editing ? (loading ? 'Saving...' : 'Save Changes') : 'Edit Profile'}
                </Button>
              </Box>

              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>
              )}

              <form onSubmit={formik.handleSubmit}>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      id="nombre"
                      name="nombre"
                      label="Full Name"
                      value={formik.values.nombre}
                      onChange={formik.handleChange}
                      error={formik.touched.nombre && Boolean(formik.errors.nombre)}
                      helperText={formik.touched.nombre && formik.errors.nombre}
                      disabled={!editing}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      id="email"
                      name="email"
                      label="Email Address"
                      type="email"
                      value={formik.values.email}
                      onChange={formik.handleChange}
                      error={formik.touched.email && Boolean(formik.errors.email)}
                      helperText={formik.touched.email && formik.errors.email}
                      disabled={!editing}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      id="telefono"
                      name="telefono"
                      label="Phone Number"
                      value={formik.values.telefono}
                      onChange={formik.handleChange}
                      error={formik.touched.telefono && Boolean(formik.errors.telefono)}
                      helperText={formik.touched.telefono && formik.errors.telefono}
                      disabled={!editing}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <FormControl fullWidth disabled>
                      <InputLabel>Role</InputLabel>
                      <Select
                        value={formik.values.rol}
                        label="Role"
                      >
                        {Object.values(USER_ROLES).map(role => (
                          <MenuItem key={role} value={role}>
                            {role.replace('_', ' ')}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>

                {editing && (
                  <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={loading}
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={handleEditToggle}
                    >
                      Cancel
                    </Button>
                  </Box>
                )}
              </form>
            </CardContent>
          </Card>

          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                Account Settings
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  <Typography variant="body1" fontWeight="bold">
                    Change Password
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Update your password to keep your account secure
                  </Typography>
                </Box>
                <Button variant="outlined">
                  Change Password
                </Button>
              </Box>
              
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body1" fontWeight="bold">
                    Delete Account
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Permanently delete your account and all data
                  </Typography>
                </Box>
                <Button variant="outlined" color="error">
                  Delete Account
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ProfilePage;