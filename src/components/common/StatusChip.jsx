import React from 'react';
import { Chip } from '@mui/material';
import { STATUS_COLORS } from '../../utils/constants';

const StatusChip = ({ status, variant = 'filled', size = 'small',}) => {
  const color = STATUS_COLORS[status] || '#9e9e9e';
  
  return (
    <Chip
      label={status}
      color={color}
      variant={variant}
      size={size}
      sx={{
        fontWeight: 500,
        textTransform: 'capitalize',
      }}
    />
  );
};

export default StatusChip;