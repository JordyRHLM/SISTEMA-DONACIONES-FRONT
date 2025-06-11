import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Chip,
  Alert,
} from '@mui/material';
import { Add, Delete, Save, ArrowBack } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAsyncAction } from '../../hooks/useApi';
import { campaignService } from '../../services/campaignService';
import { CAMPAIGN_STATUS, DONATION_TYPES } from '../../utils/constants';

const validationSchema = yup.object({
  titulo: yup
    .string('Enter campaign title')
    .min(5, 'Title should be at least 5 characters')
    .max(200, 'Title should not exceed 200 characters')
    .required('Title is required'),
  descripcion: yup
    .string('Enter campaign description')
    .min(50, 'Description should be at least 50 characters')
    .required('Description is required'),
  objetivo: yup
    .number('Enter target amount')
    .positive('Target amount must be positive')
    .required('Target amount is required'),
  fechaFin: yup
    .date('Enter end date')
    .min(new Date(), 'End date must be in the future')
    .required('End date is required'),
});

const CreateCampaignPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { execute: createCampaign, loading, error } = useAsyncAction();

  const formik = useFormik({
    initialValues: {
      titulo: '',
      descripcion: '',
      objetivo: '',
      fechaFin: '',
      tiposDonacionPermitidos: [DONATION_TYPES.MONETARY],
      items: [],
      organizacionId: user?.organizacionId || '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const meta = {
          objetivo: parseFloat(values.objetivo),
          items: values.items,
          tiposDonacionPermitidos: values.tiposDonacionPermitidos,
        };

        await createCampaign(async () => {
          await campaignService.createCampaign({
            ...values,
            meta: JSON.stringify(meta),
            estado: CAMPAIGN_STATUS.DRAFT,
          });
        });

        navigate('/campaigns');
      } catch (error) {
        console.error('Error creating campaign:', error);
      }
    },
  });

  const handleAddItem = () => {
    formik.setFieldValue('items', [
      ...formik.values.items,
      { nombre: '', cantidad: 1, descripcion: '' }
    ]);
  };

  const handleRemoveItem = (index) => {
    const newItems = formik.values.items.filter((_, i) => i !== index);
    formik.setFieldValue('items', newItems);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formik.values.items];
    newItems[index][field] = value;
    formik.setFieldValue('items', newItems);
  };

  const handleDonationTypeToggle = (type) => {
    const current = formik.values.tiposDonacionPermitidos;
    if (current.includes(type)) {
      if (current.length > 1) { // Keep at least one type
        formik.setFieldValue('tiposDonacionPermitidos', current.filter(t => t !== type));
      }
    } else {
      formik.setFieldValue('tiposDonacionPermitidos', [...current, type]);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        minWidth: '100vw',
        p: { xs: 2, sm: 4 },
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <Box sx={{ width: '100%', maxWidth: '1400px' }}>
        {/* Todo el contenido actual */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <IconButton onClick={() => navigate('/campaigns')} sx={{ mr: 2 }}>
            <ArrowBack />
          </IconButton>
          <Typography variant="h4" component="h1" fontWeight="bold">
            Create New Campaign
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Campaign Details
                  </Typography>

                  <TextField
                    fullWidth
                    id="titulo"
                    name="titulo"
                    label="Campaign Title"
                    value={formik.values.titulo}
                    onChange={formik.handleChange}
                    error={formik.touched.titulo && Boolean(formik.errors.titulo)}
                    helperText={formik.touched.titulo && formik.errors.titulo}
                    margin="normal"
                  />

                  <TextField
                    fullWidth
                    id="descripcion"
                    name="descripcion"
                    label="Description"
                    multiline
                    rows={6}
                    value={formik.values.descripcion}
                    onChange={formik.handleChange}
                    error={formik.touched.descripcion && Boolean(formik.errors.descripcion)}
                    helperText={formik.touched.descripcion && formik.errors.descripcion}
                    margin="normal"
                  />

                  <Grid container spacing={2} sx={{ mt: 2 }}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        id="objetivo"
                        name="objetivo"
                        label="Target Amount ($)"
                        type="number"
                        value={formik.values.objetivo}
                        onChange={formik.handleChange}
                        error={formik.touched.objetivo && Boolean(formik.errors.objetivo)}
                        helperText={formik.touched.objetivo && formik.errors.objetivo}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        id="fechaFin"
                        name="fechaFin"
                        label="End Date"
                        type="date"
                        value={formik.values.fechaFin}
                        onChange={formik.handleChange}
                        error={formik.touched.fechaFin && Boolean(formik.errors.fechaFin)}
                        helperText={formik.touched.fechaFin && formik.errors.fechaFin}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* Items Section */}
              <Card sx={{ mt: 3 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h6">
                      Items Needed (Optional)
                    </Typography>
                    <Button
                      startIcon={<Add />}
                      onClick={handleAddItem}
                      variant="outlined"
                    >
                      Add Item
                    </Button>
                  </Box>

                  {formik.values.items.map((item, index) => (
                    <Card key={index} variant="outlined" sx={{ mb: 2, p: 2 }}>
                      <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={4}>
                          <TextField
                            fullWidth
                            label="Item Name"
                            value={item.nombre}
                            onChange={(e) => handleItemChange(index, 'nombre', e.target.value)}
                          />
                        </Grid>
                        <Grid item xs={12} md={2}>
                          <TextField
                            fullWidth
                            label="Quantity"
                            type="number"
                            value={item.cantidad}
                            onChange={(e) => handleItemChange(index, 'cantidad', parseInt(e.target.value))}
                          />
                        </Grid>
                        <Grid item xs={12} md={5}>
                          <TextField
                            fullWidth
                            label="Description"
                            value={item.descripcion}
                            onChange={(e) => handleItemChange(index, 'descripcion', e.target.value)}
                          />
                        </Grid>
                        <Grid item xs={12} md={1}>
                          <IconButton
                            onClick={() => handleRemoveItem(index)}
                            color="error"
                          >
                            <Delete />
                          </IconButton>
                        </Grid>
                      </Grid>
                    </Card>
                  ))}

                  {formik.values.items.length === 0 && (
                    <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                      <Typography variant="body2">
                        No items added yet. Click "Add Item" to specify needed materials.
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Donation Settings
                  </Typography>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Select which types of donations you'll accept:
                  </Typography>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {Object.entries(DONATION_TYPES).map(([key, value]) => (
                      <Chip
                        key={value}
                        label={key.replace('_', ' ')}
                        color={formik.values.tiposDonacionPermitidos.includes(value) ? 'primary' : 'default'}
                        variant={formik.values.tiposDonacionPermitidos.includes(value) ? 'filled' : 'outlined'}
                        onClick={() => handleDonationTypeToggle(value)}
                        sx={{ justifyContent: 'flex-start' }}
                      />
                    ))}
                  </Box>
                </CardContent>
              </Card>

              <Box sx={{ mt: 3 }}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  startIcon={<Save />}
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'Create Campaign'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Box>
    </Box>
  );
};

export default CreateCampaignPage;