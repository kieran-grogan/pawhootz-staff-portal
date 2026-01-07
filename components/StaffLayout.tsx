import React, { useMemo, useState } from 'react';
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
import { alpha, useTheme } from '@mui/material/styles';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useStaffAuth } from '@/contexts/StaffAuthContext';
import type { SvgIconComponent } from '@mui/icons-material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import DashboardIcon from '@mui/icons-material/Dashboard';
import HolidayVillageIcon from '@mui/icons-material/HolidayVillage';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import SchoolIcon from '@mui/icons-material/School';
import GroupsIcon from '@mui/icons-material/Groups';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ContentCutIcon from '@mui/icons-material/ContentCut';
import HotelIcon from '@mui/icons-material/Hotel';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { clientConfig } from '@/config/clientConfig';

const DRAWER_WIDTH = 280;

type NavigationItem = {
  path: string;
  label: string;
  icon: SvgIconComponent;
  description: string;
};

interface StaffLayoutProps {
  children: React.ReactNode;
  navigationItems?: NavigationItem[];
  navigationLabel?: string;
}

const StaffLayout: React.FC<StaffLayoutProps> = ({ children, navigationItems: navigationItemsProp, navigationLabel }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, role } = useStaffAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useMediaQuery((muiTheme: Theme) => muiTheme.breakpoints.down('lg'));
  const isTablet = useMediaQuery((muiTheme: Theme) => muiTheme.breakpoints.down('md'));
  const theme = useTheme();
  const whiteOverlay = (opacity: number) => alpha(theme.palette.common.white, opacity);
  const blackOverlay = (opacity: number) => alpha(theme.palette.common.black, opacity);
  const drawerGradient =
    theme.customGradients.drawer ||
    `linear-gradient(145deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`;
  const surfaceGradient =
    theme.customGradients.surface ||
    `linear-gradient(135deg, ${whiteOverlay(0.95)} 0%, ${whiteOverlay(0.75)} 100%)`;
  const activeNavBackground = `linear-gradient(135deg, ${whiteOverlay(0.2)} 0%, ${whiteOverlay(0.1)} 100%)`;
  const hoverNavBackground = `linear-gradient(135deg, ${whiteOverlay(0.15)} 0%, ${whiteOverlay(0.08)} 100%)`;
  const { logo, companyName, shortName, tagline, appName } = clientConfig;
  const logoSrc = logo.light || logo.dark || '/assets/pawhootz-logo-circle.png';
  const brandShortName = (shortName || companyName || appName).toUpperCase();
  const brandTagline = tagline || companyName || appName;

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

  const defaultNavigationItems = useMemo<NavigationItem[]>(() => {
    if (role === 'frontdesk') {
      return [
        {
          path: '/dashboard',
          label: 'Dashboard',
          icon: DashboardIcon,
          description: 'Today’s schedule and tasks'
        },
        {
          path: '/frontdesk/queue',
          label: 'Client Queue',
          icon: FormatListBulletedIcon,
          description: 'Manage arrivals and status updates'
        },
        {
          path: '/frontdesk/boarding',
          label: 'Boarding Houses',
          icon: HolidayVillageIcon,
          description: 'Check boarding occupancy'
        },
        {
          path: '/daycare',
          label: 'Daycare',
          icon: GroupsIcon,
          description: 'Daycare check-ins and yard status'
        },
        {
          path: '/training',
          label: 'Training',
          icon: SchoolIcon,
          description: 'Lessons and progress tracking'
        },
        {
          path: '/calendar',
          label: 'Calendar',
          icon: CalendarTodayIcon,
          description: 'Full Schedule View'
        },
        {
          path: '/grooming/schedule',
          label: 'Grooming Schedule',
          icon: ContentCutIcon,
          description: 'Grooming appointments overview'
        },
        {
          path: '/training/schedule',
          label: 'Training Schedule',
          icon: SchoolIcon,
          description: 'Training appointments and sessions'
        },
        {
          path: '/stays/active',
          label: 'Active Stays',
          icon: HotelIcon,
          description: 'Active boarding and daycare stays'
        },
        {
          path: '/store/orders',
          label: 'Store Orders',
          icon: ShoppingCartIcon,
          description: 'Manage store order fulfillment'
        }
      ];
    }

    return [
      {
        path: '/dashboard',
        label: 'Dashboard',
        icon: DashboardIcon,
        description: 'Today’s schedule and tasks'
      },
      {
        path: '/daycare',
        label: 'Daycare',
        icon: GroupsIcon,
        description: 'Daycare check-ins and yard status'
      },
      {
        path: '/training',
        label: 'Training',
        icon: SchoolIcon,
        description: 'Lessons and progress tracking'
      },
      {
        path: '/calendar',
        label: 'Calendar',
        icon: CalendarTodayIcon,
        description: 'Full Schedule View'
      }
    ];
  }, [role]);

  const navigationItems = navigationItemsProp ?? defaultNavigationItems;
  const navigationTitle = navigationLabel ?? (role === 'frontdesk' ? 'SECTIONS' : 'NAVIGATION');

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        background: drawerGradient,
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background:
            'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.03"%3E%3Ccircle cx="30" cy="30" r="1"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          opacity: 0.5
        }
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: { xs: 2, sm: 3 },
          background: whiteOverlay(0.1),
          backdropFilter: 'blur(10px)',
          borderBottom: `1px solid ${whiteOverlay(0.1)}`,
          position: 'relative',
          zIndex: 1
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar
              src={logoSrc || undefined}
              alt={logo.altText || companyName}
              sx={{
                width: { xs: 36, sm: 44 },
                height: { xs: 36, sm: 44 },
                borderRadius: 2,
                boxShadow: `0 4px 12px ${blackOverlay(0.2)}`
              }}
            />
            <Box sx={{ ml: 1.5, display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="subtitle2" sx={{ 
                color: theme.palette.common.white, 
                fontWeight: 700,
                fontSize: '0.85rem',
                letterSpacing: '0.5px'
              }}>
                {brandShortName}
              </Typography>
              <Typography variant="caption" sx={{ 
                color: whiteOverlay(0.8),
                fontSize: '0.7rem',
                fontWeight: 500
              }}>
                {brandTagline}
              </Typography>
            </Box>
          </Box>
          {isMobile && (
            <IconButton 
              onClick={handleDrawerToggle}
              sx={{ 
                color: theme.palette.common.white,
                '&:hover': { bgcolor: whiteOverlay(0.1) }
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
          background: whiteOverlay(0.08),
          borderRadius: 3,
          border: `1px solid ${whiteOverlay(0.1)}`
        }}>
          <Avatar sx={{ 
            width: 40, 
            height: 40,
            bgcolor: whiteOverlay(0.2),
            color: theme.palette.common.white
          }}>
            <AccountCircleIcon />
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ 
              color: theme.palette.common.white, 
              fontWeight: 600,
              fontSize: '0.9rem'
            }}>
              Staff Member
            </Typography>
            <Chip 
              label="Admin Access" 
              size="small" 
              sx={{ 
                bgcolor: alpha(theme.palette.success.main, 0.2),
                color: theme.palette.success.main,
                fontSize: '0.7rem',
                height: 20,
                mt: 0.5,
                border: `1px solid ${alpha(theme.palette.success.main, 0.3)}`
              }} 
            />
          </Box>
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ px: 2, py: 1, position: 'relative', zIndex: 1 }}>
        <Typography variant="overline" sx={{ 
          color: whiteOverlay(0.6),
          fontSize: '0.7rem',
          fontWeight: 700,
          letterSpacing: '1px',
          px: 2,
          py: 1,
          display: 'block'
        }}>
          {navigationTitle}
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
                  background: isActive(item.path) ? activeNavBackground : 'transparent',
                  border: isActive(item.path)
                    ? `1px solid ${whiteOverlay(0.2)}`
                    : '1px solid transparent',
                  boxShadow: isActive(item.path)
                    ? `0 8px 32px ${blackOverlay(0.2)}`
                    : 'none',
                  transform: isActive(item.path) ? 'translateY(-1px)' : 'none',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': { 
                    background: hoverNavBackground,
                    transform: 'translateY(-2px)',
                    boxShadow: `0 12px 48px ${blackOverlay(0.3)}`,
                    border: `1px solid ${whiteOverlay(0.15)}`
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 48 }}>
                  <item.icon sx={{ 
                    color: isActive(item.path) ? theme.palette.common.white : whiteOverlay(0.8),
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
                    color: isActive(item.path) ? theme.palette.common.white : whiteOverlay(0.9)
                  }}
                  secondaryTypographyProps={{
                    fontSize: '0.75rem',
                    color: isActive(item.path) ? whiteOverlay(0.8) : whiteOverlay(0.6)
                  }}
                />
                {isActive(item.path) && (
                  <Box sx={{ 
                    width: 4, 
                    height: 24, 
                    bgcolor: theme.palette.common.white,
                    borderRadius: 2,
                    ml: 1,
                    boxShadow: `0 0 8px ${whiteOverlay(0.5)}`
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
        background: `linear-gradient(to top, ${blackOverlay(0.2)} 0%, transparent 100%)`,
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
          color: theme.palette.common.white,
          borderColor: whiteOverlay(0.3),
          borderRadius: 3,
          py: 1.5,
          fontWeight: 600,
          fontSize: '0.9rem',
          background: whiteOverlay(0.05),
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s ease',
          '&:hover': { 
            borderColor: whiteOverlay(0.5),
            background: whiteOverlay(0.1),
            transform: 'translateY(-1px)',
            boxShadow: `0 8px 24px ${blackOverlay(0.2)}`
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
      background: surfaceGradient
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
            boxShadow: `24px 0 48px ${blackOverlay(0.2)}`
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
            boxShadow: `12px 0 48px ${blackOverlay(0.1)}`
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
              background: whiteOverlay(0.9),
              backdropFilter: 'blur(20px)',
              color: theme.palette.text.primary,
              borderBottom: `1px solid ${alpha(theme.palette.common.black, 0.05)}`,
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
                  background: alpha(theme.palette.primary.main, 0.1),
                  '&:hover': { 
                    background: alpha(theme.palette.primary.main, 0.2),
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
                  background: theme.customGradients.primary || theme.palette.primary.main,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                {appName}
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
                    color: theme.palette.text.secondary,
                    '&:hover': { 
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: theme.palette.primary.main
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
                    color: theme.palette.text.secondary,
                    border: `1px solid ${alpha(theme.palette.text.primary, 0.1)}`,
                    background: whiteOverlay(0.8),
                    '&:hover': {
                      background: alpha(theme.palette.error.main, 0.1),
                      color: theme.palette.error.main,
                      borderColor: alpha(theme.palette.error.main, 0.2),
                      transform: 'translateY(-1px)',
                      boxShadow: `0 4px 12px ${alpha(theme.palette.error.main, 0.15)}`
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
                background: whiteOverlay(0.7),
                backdropFilter: 'blur(20px)',
                borderRadius: { xs: 3, sm: 4 },
                border: `1px solid ${whiteOverlay(0.2)}`,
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

