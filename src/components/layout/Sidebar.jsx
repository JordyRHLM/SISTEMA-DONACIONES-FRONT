import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Box,
} from '@mui/material';
import {
  Dashboard,
  Campaign,
  VolunteerActivism as Volunteer,
  Business,
  Analytics,
  Settings,
  People,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const drawerWidth = 280;

const Sidebar = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  console.log('User data:', auth.user);
  console.log('Is Admin:', auth.hasRole('ADMIN'));
  console.log('Is Org Owner:', auth.hasRole('ORGANIZATION_OWNER'));
  console.log('Is Regular User:', !auth.user?.isAdmin && !auth.user?.isOrgOwner);

  const menuItems = [
  {
    text: 'Dashboard',
    icon: <Dashboard />,
    path: '/dashboard',
    roles: ['ADMIN', 'ORGANIZATION_OWNER', 'REGULAR_USER'], // Todos pueden ver
  },
  {
    text: 'Campaigns',
    icon: <Campaign />,
    path: '/campaigns',
    roles: ['ADMIN', 'ORGANIZATION_OWNER', 'REGULAR_USER'], // Todos pueden ver
  },
  {
    text: 'Donations',
    icon: <Volunteer />,
    path: '/donations',
    roles: ['ADMIN', 'ORGANIZATION_OWNER'], // Solo admin y org owner
  },
  {
    text: 'Organizations',
    icon: <Business />,
    path: '/organizations',
    roles: ['ADMIN'], // Solo admin
  },
  {
    text: 'Collaborations',
    icon: <People />,
    path: '/collaborations',
    roles: ['ADMIN', 'ORGANIZATION_OWNER'], // Admin y org owner
  },
  {
    text: 'Analytics',
    icon: <Analytics />,
    path: '/analytics',
    roles: ['ADMIN', 'ORGANIZATION_OWNER'], // Admin y org owner
  },
  {
    text: 'Settings',
    icon: <Settings />,
    path: '/settings',
    roles: ['ADMIN'], // Solo admin
  },
];

  const handleNavigation = (path) => {
    navigate(path);
    onClose();
  };

  const drawerContent = (
    <Box sx={{ width: drawerWidth, height: '100%' }}>
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" color="primary" fontWeight="bold">
          DonationHub
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Donation Management System
        </Typography>
      </Box>
      <Divider />
      <List>
        {menuItems
    .filter(item => {
      const shouldShow = auth.hasAnyRole(item.roles);
      console.log(`Item ${item.text} should show:`, shouldShow);
      return shouldShow;
    })
          .map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                selected={location.pathname === item.path}
                onClick={() => handleNavigation(item.path)}
                sx={{
                  mx: 1,
                  borderRadius: 1,
                  '&.Mui-selected': {
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    '&:hover': {
                      backgroundColor: 'primary.dark',
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'primary.contrastText',
                    },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
      </List>
    </Box>
  );

  return (
    <Drawer
      variant="temporary"
      open={open}
      onClose={onClose}
      ModalProps={{
        keepMounted: true,
      }}
      sx={{
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;