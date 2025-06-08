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
import { USER_ROLES } from '../../utils/constants';

const drawerWidth = 280;

const Sidebar = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { hasRole, hasAnyRole } = useAuth();

  const menuItems = [
    {
      text: 'Dashboard',
      icon: <Dashboard />,
      path: '/dashboard',
      roles: [USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER, USER_ROLES.REGULAR_USER],
    },
    {
      text: 'Campaigns',
      icon: <Campaign />,
      path: '/campaigns',
      roles: [USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER, USER_ROLES.REGULAR_USER],
    },
    {
      text: 'Donations',
      icon: <Volunteer />,
      path: '/donations',
      roles: [USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER, USER_ROLES.REGULAR_USER],
    },
    {
      text: 'Organizations',
      icon: <Business />,
      path: '/organizations',
      roles: [USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER],
    },
    {
      text: 'Collaborations',
      icon: <People />,
      path: '/collaborations',
      roles: [USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER],
    },
    {
      text: 'Analytics',
      icon: <Analytics />,
      path: '/analytics',
      roles: [USER_ROLES.ADMIN, USER_ROLES.ORGANIZATION_OWNER],
    },
    {
      text: 'Settings',
      icon: <Settings />,
      path: '/settings',
      roles: [USER_ROLES.ADMIN],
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
          .filter(item => hasAnyRole(item.roles))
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