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
  Theme,
  Avatar,
  Chip,
  Fade,
  Slide,
  Paper
} from '@mui/material';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useStaffAuth } from '../src/contexts/StaffAuthContext';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import NotificationsIcon from '@mui/icons-material/Notifications';

const DRAWER_WIDTH = 280;

interface StaffLayoutProps {
  children: React.ReactNode;
}

const StaffLayout: React.FC<StaffLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn, logout } = useStaffAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'));
  const isTablet = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'));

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

  const navigationItems = [
    {
      path: '/dashboard',
      label: 'Dashboard',
      icon: DashboardIcon,
      description: 'Overview & Today\'s Schedule'
    },
    {
      path: '/calendar',
      label: 'Calendar',
      icon: CalendarTodayIcon,
      description: 'Full Schedule View'
    }
  ];

  const drawerContent = (
    <Box sx={{ 
      height: '100%', 
      background: 'linear-gradient(145deg, #001a4d 0%, #003087 50%, #004ca3 100%)',
      position: 'relative',
      overflow: 'hidden',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.03"%3E%3Ccircle cx="30" cy="30" r="1"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
        opacity: 0.5
      }
    }}>
      {/* Header */}
      <Box sx={{ 
        p: { xs: 2, sm: 3 }, 
        background: 'rgba(255,255,255,0.1)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        position: 'relative',
        zIndex: 1
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar
              src="https://storage.googleapis.com/msgsndr/mGAU84INytusQO0Fo5P9/media/67dd91d1e4e645daae873fe7.png"
              alt="Champion Dog Products"
              sx={{ 
                width: { xs: 36, sm: 44 }, 
                height: { xs: 36, sm: 44 },
                borderRadius: 2,
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
              }}
            />
            <Box sx={{ ml: 1.5, display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="subtitle2" sx={{ 
                color: 'white', 
                fontWeight: 700,
                fontSize: '0.85rem',
                letterSpacing: '0.5px'
              }}>
                CHAMPION
              </Typography>
              <Typography variant="caption" sx={{ 
                color: 'rgba(255,255,255,0.8)',
                fontSize: '0.7rem',
                fontWeight: 500
              }}>
                Dog Products
              </Typography>
            </Box>
          </Box>
          {isMobile && (
            <IconButton 
              onClick={handleDrawerToggle}
              sx={{ 
                color: 'white',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
              }}
            >
              <CloseIcon />
            </IconButton>
          )}
        </Box>
        
        {/* User Info */}
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 1.5,
          p: 2,
          background: 'rgba(255,255,255,0.08)',
          borderRadius: 3,
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <Avatar sx={{ 
            width: 40, 
            height: 40,
            bgcolor: 'rgba(255,255,255,0.2)',
            color: 'white'
          }}>
            <AccountCircleIcon />
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ 
              color: 'white', 
              fontWeight: 600,
              fontSize: '0.9rem'
            }}>
              Staff Member
            </Typography>
            <Chip 
              label="Admin Access" 
              size="small" 
              sx={{ 
                bgcolor: 'rgba(76, 175, 80, 0.2)',
                color: '#4CAF50',
                fontSize: '0.7rem',
                height: 20,
                mt: 0.5,
                border: '1px solid rgba(76, 175, 80, 0.3)'
              }} 
            />
          </Box>
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ px: 2, py: 1, position: 'relative', zIndex: 1 }}>
        <Typography variant="overline" sx={{ 
          color: 'rgba(255,255,255,0.6)',
          fontSize: '0.7rem',
          fontWeight: 700,
          letterSpacing: '1px',
          px: 2,
          py: 1,
          display: 'block'
        }}>
          NAVIGATION
        </Typography>
        
        <List sx={{ p: 0 }}>
          {navigationItems.map((item) => (
            <Fade key={item.path} in timeout={300}>
              <ListItem 
                component={Link} 
                to={item.path}
                onClick={isMobile ? handleDrawerToggle : undefined}
                sx={{ 
                  mb: 1,
                  borderRadius: 3,
                  mx: 1,
                  px: 2,
                  py: 1.5,
                  background: isActive(item.path) 
                    ? 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%)'
                    : 'transparent',
                  border: isActive(item.path) 
                    ? '1px solid rgba(255,255,255,0.2)' 
                    : '1px solid transparent',
                  boxShadow: isActive(item.path) 
                    ? '0 8px 32px rgba(0,0,0,0.2)' 
                    : 'none',
                  transform: isActive(item.path) ? 'translateY(-1px)' : 'none',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': { 
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.08) 100%)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 48px rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.15)'
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 48 }}>
                  <item.icon sx={{ 
                    color: isActive(item.path) ? 'white' : 'rgba(255,255,255,0.8)',
                    fontSize: 24,
                    transition: 'all 0.3s ease'
                  }} />
                </ListItemIcon>
                <ListItemText 
                  primary={item.label}
                  secondary={item.description}
                  primaryTypographyProps={{ 
                    fontSize: '0.95rem',
                    fontWeight: isActive(item.path) ? 600 : 500,
                    color: isActive(item.path) ? 'white' : 'rgba(255,255,255,0.9)'
                  }}
                  secondaryTypographyProps={{
                    fontSize: '0.75rem',
                    color: isActive(item.path) ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.6)'
                  }}
                />
                {isActive(item.path) && (
                  <Box sx={{ 
                    width: 4, 
                    height: 24, 
                    bgcolor: 'white',
                    borderRadius: 2,
                    ml: 1,
                    boxShadow: '0 0 8px rgba(255,255,255,0.5)'
                  }} />
                )}
              </ListItem>
            </Fade>
          ))}
        </List>
      </Box>

      {/* Bottom Section */}
      <Box sx={{ 
        position: 'absolute', 
        bottom: 0, 
        left: 0, 
        right: 0, 
        p: 2,
        background: 'linear-gradient(to top, rgba(0,0,0,0.2) 0%, transparent 100%)',
        zIndex: 1
      }}>
        <Button
          fullWidth
          variant="outlined"
          onClick={() => {
            handleLogout();
            if (isMobile) handleDrawerToggle();
          }}
          startIcon={<LogoutIcon />}
          sx={{ 
            color: 'white',
            borderColor: 'rgba(255,255,255,0.3)',
            borderRadius: 3,
            py: 1.5,
            fontWeight: 600,
            fontSize: '0.9rem',
            background: 'rgba(255,255,255,0.05)',
            backdropFilter: 'blur(10px)',
            transition: 'all 0.3s ease',
            '&:hover': { 
              borderColor: 'rgba(255,255,255,0.5)',
              background: 'rgba(255,255,255,0.1)',
              transform: 'translateY(-1px)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
            }
          }}
        >
          Sign Out
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ 
      display: 'flex', 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
    }}>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            border: 'none',
            boxShadow: '24px 0 48px rgba(0,0,0,0.2)'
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
          display: { xs: 'none', lg: 'block' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            border: 'none',
            boxShadow: '12px 0 48px rgba(0,0,0,0.1)'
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
          minHeight: '100vh',
          width: { xs: '100%', lg: `calc(100% - ${DRAWER_WIDTH}px)` },
          position: 'relative'
        }}
      >
        <Slide direction="down" in timeout={400}>
          <AppBar 
            position="sticky" 
            elevation={0}
            sx={{ 
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(20px)',
              color: '#1e293b',
              borderBottom: '1px solid rgba(0,0,0,0.05)',
              zIndex: 1200
            }}
          >
            <Toolbar sx={{ 
              minHeight: { xs: 64, sm: 72 },
              px: { xs: 2, sm: 3 }
            }}>
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ 
                  mr: 2, 
                  display: { lg: 'none' },
                  background: 'rgba(0,48,135,0.1)',
                  '&:hover': { 
                    background: 'rgba(0,48,135,0.2)',
                    transform: 'scale(1.05)'
                  },
                  transition: 'all 0.2s ease'
                }}
              >
                <MenuIcon />
              </IconButton>

              <Typography 
                variant="h6" 
                component="div" 
                sx={{ 
                  flexGrow: 1, 
                  fontWeight: 700,
                  fontSize: { xs: '1.1rem', sm: '1.3rem' },
                  background: 'linear-gradient(135deg, #003087 0%, #0066cc 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                Champion Staff Portal
              </Typography>

              {/* Desktop Actions */}
              <Box sx={{ 
                display: { xs: 'none', sm: 'flex' }, 
                alignItems: 'center', 
                gap: 1 
              }}>
                <IconButton
                  size="large"
                  sx={{ 
                    color: '#64748b',
                    '&:hover': { 
                      bgcolor: 'rgba(0,48,135,0.1)',
                      color: '#003087'
                    }
                  }}
                >
                  <NotificationsIcon />
                </IconButton>
                
                <Button 
                  color="inherit" 
                  onClick={handleLogout}
                  startIcon={<LogoutIcon />}
                  sx={{ 
                    ml: 1,
                    borderRadius: 3,
                    px: 3,
                    py: 1,
                    fontWeight: 600,
                    color: '#64748b',
                    border: '1px solid rgba(0,0,0,0.1)',
                    background: 'rgba(255,255,255,0.8)',
                    '&:hover': {
                      background: 'rgba(239,68,68,0.1)',
                      color: '#ef4444',
                      borderColor: 'rgba(239,68,68,0.2)',
                      transform: 'translateY(-1px)',
                      boxShadow: '0 4px 12px rgba(239,68,68,0.15)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  Sign Out
                </Button>
              </Box>
            </Toolbar>
          </AppBar>
        </Slide>

        <Container 
          maxWidth="xl" 
          sx={{ 
            mt: { xs: 2, sm: 3, md: 4 }, 
            mb: { xs: 2, sm: 3, md: 4 },
            px: { xs: 2, sm: 3, md: 4 },
            position: 'relative'
          }}
        >
          <Fade in timeout={600}>
            <Paper 
              elevation={0}
              sx={{ 
                background: 'rgba(255,255,255,0.7)',
                backdropFilter: 'blur(20px)',
                borderRadius: { xs: 3, sm: 4 },
                border: '1px solid rgba(255,255,255,0.2)',
                minHeight: { xs: 'calc(100vh - 160px)', sm: 'calc(100vh - 200px)' },
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
                {children}
              </Box>
            </Paper>
          </Fade>
        </Container>
      </Box>
    </Box>
  );
};

export default StaffLayout; 