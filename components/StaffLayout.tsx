import React, { useState } from 'react';
import { 
  Box, 
  Container, 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Drawer, 
  List, 
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  IconButton,
  useMediaQuery,
  Theme
} from '@mui/material';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useStaffAuth } from '../contexts/StaffAuthContext';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';

const DRAWER_WIDTH = 240;

interface StaffLayoutProps {
  children: React.ReactNode;
}

const StaffLayout: React.FC<StaffLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn, logout } = useStaffAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'));

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const drawerContent = (
    <>
      <Toolbar sx={{ bgcolor: '#003087', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', py: 1 }}>
          <img
            src="https://storage.googleapis.com/msgsndr/mGAU84INytusQO0Fo5P9/media/67dd91d1e4e645daae873fe7.png"
            alt="Champion Dog Products"
            style={{ height: '40px', marginRight: '10px' }}
          />
          <Typography variant="h6" component="div" sx={{ fontWeight: 600, color: 'white', fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Staff Portal
          </Typography>
        </Box>
        {isMobile && (
          <IconButton 
            color="inherit" 
            aria-label="close drawer"
            edge="end"
            onClick={handleDrawerToggle}
            sx={{ ml: 1 }}
          >
            <CloseIcon sx={{ color: 'white' }} />
          </IconButton>
        )}
      </Toolbar>
      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />
      <List>
        <ListItem 
          component={Link} 
          to="/dashboard"
          onClick={isMobile ? handleDrawerToggle : undefined}
          sx={{ 
            bgcolor: isActive('/dashboard') ? 'rgba(255,255,255,0.15)' : 'transparent',
            '&:hover': { 
              bgcolor: 'rgba(255,255,255,0.1)' 
            },
            py: 1.5
          }}
        >
          <ListItemIcon>
            <DashboardIcon sx={{ color: 'white' }} />
          </ListItemIcon>
          <ListItemText 
            primary="Dashboard" 
            primaryTypographyProps={{ 
              fontSize: { xs: '0.95rem', sm: '1rem' },
              color: 'white'
            }}
          />
        </ListItem>
        <ListItem 
          component={Link} 
          to="/calendar"
          onClick={isMobile ? handleDrawerToggle : undefined}
          sx={{ 
            bgcolor: isActive('/calendar') ? 'rgba(255,255,255,0.15)' : 'transparent',
            '&:hover': { 
              bgcolor: 'rgba(255,255,255,0.1)' 
            },
            py: 1.5
          }}
        >
          <ListItemIcon>
            <CalendarTodayIcon sx={{ color: 'white' }} />
          </ListItemIcon>
          <ListItemText 
            primary="Calendar" 
            primaryTypographyProps={{ 
              fontSize: { xs: '0.95rem', sm: '1rem' },
              color: 'white'
            }}
          />
        </ListItem>
      </List>
      <Box sx={{ flexGrow: 1 }} />
      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />
      <List>
        <ListItem
          onClick={() => {
            handleLogout();
            if (isMobile) handleDrawerToggle();
          }}
          sx={{ 
            '&:hover': { 
              bgcolor: 'rgba(255,255,255,0.1)' 
            },
            cursor: 'pointer',
            py: 1.5
          }}
        >
          <ListItemIcon>
            <LogoutIcon sx={{ color: 'white' }} />
          </ListItemIcon>
          <ListItemText 
            primary="Logout" 
            primaryTypographyProps={{ 
              fontSize: { xs: '0.95rem', sm: '1rem' },
              color: 'white'
            }}
          />
        </ListItem>
      </List>
    </>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }} // Better mobile performance
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            bgcolor: '#003087',
            color: 'white'
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop permanent drawer */}
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            bgcolor: '#003087',
            color: 'white'
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Main content */}
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          bgcolor: '#f8f9fa', 
          minHeight: '100vh',
          overflow: 'auto',
          width: { xs: '100%', md: `calc(100% - ${DRAWER_WIDTH}px)` }
        }}
      >
        <AppBar 
          position="sticky" 
          elevation={1}
          sx={{ 
            bgcolor: 'white', 
            color: '#003087',
            borderBottom: '1px solid #e0e0e0',
            zIndex: (theme) => theme.zIndex.drawer - 1
          }}
        >
          <Toolbar>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            <Typography 
              variant="h6" 
              component="div" 
              sx={{ 
                flexGrow: 1, 
                fontWeight: 600,
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}
            >
              Staff Dashboard
            </Typography>
            {isLoggedIn && (
              <Button 
                color="inherit" 
                onClick={handleLogout}
                startIcon={<LogoutIcon />}
                sx={{ 
                  display: { xs: 'none', sm: 'flex' }
                }}
              >
                Logout
              </Button>
            )}
          </Toolbar>
        </AppBar>
        <Container 
          maxWidth="xl" 
          sx={{ 
            mt: { xs: 2, sm: 3 }, 
            mb: { xs: 2, sm: 3 },
            px: { xs: 2, sm: 3 }
          }}
        >
          {children}
        </Container>
      </Box>
    </Box>
  );
};

export default StaffLayout; 