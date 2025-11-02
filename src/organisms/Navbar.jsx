// src/organisms/Navbar.jsx
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Menu, MenuItem,
  Box, Drawer, List, ListItem, ListItemText
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RecyclingIcon from '@mui/icons-material/Recycling';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const isResidencial = user.perfil === 'RESIDENCIAL';
  const isColetor = user.perfil === 'COLETOR';

  const handleMenu = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const toggleDrawer = () => setMobileOpen(!mobileOpen);

  const handleLogout = () => {
    logout();
    handleClose();
    navigate('/login');
  };

  const menuItems = isResidencial
    ? [{ text: 'Minhas Solicitações', path: '/minhas' }]
    : [{ text: 'Solicitações', path: '/disponiveis' }];

  const drawer = (
    <Box sx={{ width: 250, bgcolor: '#7cb342', height: '100%', color: 'white' }}>
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <RecyclingIcon sx={{ fontSize: 40 }} />
        <Typography variant="h6">EcoVille</Typography>
      </Box>
      <List>
        {menuItems.map((item) => (
          <ListItem button key={item.text} onClick={() => { navigate(item.path); toggleDrawer(); }}>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
        <ListItem button onClick={handleLogout}>
          <ListItemText primary="Logout" />
        </ListItem>
      </List>
    </Box>
  );

  return (
    <>
      <AppBar position="fixed" sx={{ bgcolor: '#7cb342', boxShadow: 3 }}>
        <Toolbar>
          {/* Mobile */}
          <IconButton edge="start" color="inherit" onClick={toggleDrawer} sx={{ display: { xs: 'flex', md: 'none' } }}>
            <MenuIcon />
          </IconButton>

          {/* Logo */}
          <RecyclingIcon sx={{ mr: 1, fontSize: 30 }} />
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            EcoVille
          </Typography>

          {/* Desktop */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2 }}>
            {menuItems.map((item) => (
              <Button
                key={item.text}
                color="inherit"
                onClick={() => navigate(item.path)}
                sx={{
                  fontWeight: location.pathname === item.path ? 'bold' : 'normal',
                  borderBottom: location.pathname === item.path ? '3px solid white' : 'none'
                }}
              >
                {item.text}
              </Button>
            ))}

            {isResidencial && (
              <Button
                variant="outlined"
                startIcon={<AddCircleOutlineIcon />}
                sx={{ borderColor: 'white', color: 'white', ml: 2 }}
                onClick={() => navigate('/nova-coleta')}
              >
                Nova Coleta
              </Button>
            )}

            <Button color="inherit" onClick={handleLogout}>
              Logout
            </Button>
          </Box>

          {/* Mobile Menu */}
          <IconButton color="inherit" onClick={handleMenu} sx={{ display: { xs: 'flex', md: 'none' } }}>
            <MenuIcon />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            sx={{ display: { xs: 'block', md: 'none' } }}
          >
            {menuItems.map((item) => (
              <MenuItem key={item.text} onClick={() => { navigate(item.path); handleClose(); }}>
                {item.text}
              </MenuItem>
            ))}
            {isResidencial && (
              <MenuItem onClick={() => { navigate('/nova-coleta'); handleClose(); }}>
                <AddCircleOutlineIcon sx={{ mr: 1 }} /> Nova Coleta
              </MenuItem>
            )}
            <MenuItem onClick={handleLogout}>Logout</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Drawer Mobile */}
      <Drawer anchor="left" open={mobileOpen} onClose={toggleDrawer}>
        {drawer}
      </Drawer>

      {/* Espaço para o AppBar fixo */}
      <Box sx={{ height: 64 }} />
    </>
  );
}