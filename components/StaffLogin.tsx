import React from 'react';
import { 
  Box, 
  Button, 
  Typography, 
  Paper, 
  Container, 
  Avatar,
  Fade,
  Slide,
  useTheme,
  useMediaQuery,
  Stack,
  Chip
} from '@mui/material';
import { 
  Login,
  Security,
  CloudCircle,
  ArrowForward,
  Verified
} from '@mui/icons-material';
import { getAuthorizationUrl } from '../services/oauth.service';

const StaffLogin: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleLogin = () => {
    // Redirect to GoHighLevel OAuth authorization URL
    window.location.href = getAuthorizationUrl();
  };

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      position: 'relative',
      overflow: 'hidden',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: '-50%',
        left: '-50%',
        width: '200%',
        height: '200%',
        background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23003087" fill-opacity="0.02"%3E%3Ccircle cx="30" cy="30" r="1"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
        animation: 'float 20s ease-in-out infinite',
        zIndex: 0
      },
      '@keyframes float': {
        '0%, 100%': { transform: 'translate(0, 0) rotate(0deg)' },
        '33%': { transform: 'translate(30px, -30px) rotate(120deg)' },
        '66%': { transform: 'translate(-20px, 20px) rotate(240deg)' }
      }
    }}>
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Box 
          sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center',
            minHeight: '100vh',
            justifyContent: 'center',
            py: { xs: 4, sm: 6 }
          }}
        >
          <Fade in timeout={800}>
            <Paper 
              elevation={0}
              sx={{ 
                p: { xs: 3, sm: 5 }, 
                width: '100%', 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                borderRadius: { xs: 3, sm: 4 },
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 4,
                  background: 'linear-gradient(90deg, #003087 0%, #0066cc 50%, #003087 100%)'
                }
              }}
            >
              <Slide direction="down" in timeout={600}>
                <Box 
                  sx={{ 
                    mb: { xs: 3, sm: 4 }, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center',
                    width: '100%'
                  }}
                >
                  {/* Logo */}
                  <Box sx={{ 
                    position: 'relative',
                    mb: { xs: 3, sm: 4 }
                  }}>
                    <Avatar
                      src="https://storage.googleapis.com/msgsndr/mGAU84INytusQO0Fo5P9/media/67dd91d1e4e645daae873fe7.png"
                      alt="Champion Dog Products"
                      sx={{ 
                        width: { xs: 80, sm: 100 }, 
                        height: { xs: 80, sm: 100 },
                        borderRadius: 3,
                        boxShadow: '0 8px 32px rgba(0,48,135,0.3)',
                        border: '3px solid rgba(255,255,255,0.8)',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                        p: 1.5
                      }}
                    />
                    <Box sx={{
                      position: 'absolute',
                      top: -8,
                      right: -8,
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(16,185,129,0.4)'
                    }}>
                      <Verified sx={{ fontSize: 18, color: 'white' }} />
                    </Box>
                  </Box>

                  {/* Main Title */}
                  <Typography 
                    variant="h3" 
                    component="h1" 
                    sx={{ 
                      fontWeight: 800, 
                      background: 'linear-gradient(135deg, #003087 0%, #0066cc 100%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      textAlign: 'center',
                      fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                      letterSpacing: '-0.025em',
                      mb: 1
                    }}
                  >
                    Staff Portal
                  </Typography>

                  {/* Subtitle */}
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      color: '#64748b',
                      textAlign: 'center',
                      fontWeight: 500,
                      fontSize: { xs: '1rem', sm: '1.125rem' },
                      mb: 2
                    }}
                  >
                    Champion Dog Products
                  </Typography>

                  {/* Status Chip */}
                  <Chip 
                    icon={<Security />}
                    label="Secure Access Required"
                    sx={{
                      background: 'linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(5,150,105,0.15) 100%)',
                      color: '#059669',
                      border: '1px solid rgba(16,185,129,0.2)',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      px: 2,
                      py: 0.5,
                      '& .MuiChip-icon': {
                        color: '#059669'
                      }
                    }}
                  />
                </Box>
              </Slide>

              <Slide direction="up" in timeout={800}>
                <Box sx={{ width: '100%', mb: { xs: 3, sm: 4 } }}>
                  {/* Description */}
                  <Paper 
                    elevation={0}
                    sx={{ 
                      p: { xs: 2.5, sm: 3 },
                      background: 'linear-gradient(135deg, rgba(0,48,135,0.03) 0%, rgba(0,102,204,0.05) 100%)',
                      border: '1px solid rgba(0,48,135,0.1)',
                      borderRadius: 3,
                      textAlign: 'center'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                      <Avatar sx={{ 
                        bgcolor: 'rgba(0,48,135,0.1)',
                        color: '#003087',
                        width: 40,
                        height: 40,
                        mr: 1.5
                      }}>
                        <CloudCircle />
                      </Avatar>
                      <Typography 
                        variant="subtitle1" 
                        sx={{ 
                          fontWeight: 700,
                          color: '#1e293b',
                          fontSize: { xs: '1rem', sm: '1.125rem' }
                        }}
                      >
                        GoHighLevel Integration
                      </Typography>
                    </Box>
                    
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        color: '#64748b',
                        lineHeight: 1.6,
                        fontSize: { xs: '0.9rem', sm: '1rem' }
                      }}
                    >
                      Access your personalized dashboard with appointments, customer information, and team collaboration tools.
                    </Typography>
                  </Paper>
                </Box>
              </Slide>

              <Slide direction="up" in timeout={1000}>
                <Box sx={{ width: '100%', mb: { xs: 2, sm: 3 } }}>
                  {/* Login Button */}
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleLogin}
                    endIcon={<ArrowForward />}
                    sx={{
                      width: '100%',
                      background: 'linear-gradient(135deg, #003087 0%, #0066cc 100%)',
                      py: { xs: 1.5, sm: 2 },
                      px: 4,
                      borderRadius: 3,
                      fontSize: { xs: '1rem', sm: '1.125rem' },
                      fontWeight: 700,
                      textTransform: 'none',
                      boxShadow: '0 8px 32px rgba(0,48,135,0.3)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      position: 'relative',
                      overflow: 'hidden',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #002766 0%, #0052a3 100%)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 12px 48px rgba(0,48,135,0.4)',
                      },
                      '&:active': {
                        transform: 'translateY(0px)',
                      },
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: '-100%',
                        width: '100%',
                        height: '100%',
                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                        transition: 'left 0.5s ease'
                      },
                      '&:hover::before': {
                        left: '100%'
                      }
                    }}
                  >
                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 1.5,
                      position: 'relative',
                      zIndex: 1
                    }}>
                      <Login sx={{ fontSize: { xs: 20, sm: 24 } }} />
                      Sign in with GoHighLevel
                    </Box>
                  </Button>

                  {/* Features List */}
                  <Stack 
                    spacing={1} 
                    sx={{ 
                      mt: 3,
                      p: 2,
                      borderRadius: 2,
                      background: 'rgba(248,250,252,0.8)',
                      border: '1px solid rgba(0,0,0,0.05)'
                    }}
                  >
                    <Typography variant="overline" sx={{ 
                      color: 'text.secondary',
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      letterSpacing: '1px',
                      textAlign: 'center',
                      mb: 1
                    }}>
                      PORTAL FEATURES
                    </Typography>
                    
                    {[
                      'View daily appointments & schedules',
                      'Access customer & pet information',
                      'Manage calendar across all locations',
                      'Secure staff-only access controls'
                    ].map((feature, index) => (
                      <Box key={index} sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 1.5,
                        py: 0.5
                      }}>
                        <Box sx={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                          flexShrink: 0
                        }} />
                        <Typography variant="body2" sx={{ 
                          color: '#374151',
                          fontSize: { xs: '0.8rem', sm: '0.875rem' },
                          fontWeight: 500
                        }}>
                          {feature}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              </Slide>
            </Paper>
          </Fade>
          
          <Fade in timeout={1200}>
            <Paper 
              elevation={0}
              sx={{ 
                mt: { xs: 3, sm: 4 },
                p: { xs: 2, sm: 3 },
                background: 'rgba(255,255,255,0.8)',
                backdropFilter: 'blur(10px)',
                borderRadius: 3,
                border: '1px solid rgba(0,0,0,0.05)',
                textAlign: 'center'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1.5 }}>
                <Security sx={{ fontSize: 20, color: '#f59e0b', mr: 1 }} />
                <Typography 
                  variant="subtitle2" 
                  sx={{ 
                    color: '#f59e0b',
                    fontWeight: 700,
                    fontSize: '0.85rem'
                  }}
                >
                  AUTHORIZED PERSONNEL ONLY
                </Typography>
              </Box>
              
              <Typography 
                variant="body2" 
                sx={{ 
                  color: '#64748b',
                  fontSize: { xs: '0.8rem', sm: '0.875rem' },
                  lineHeight: 1.5
                }}
              >
                This portal is exclusively for Champion Dog Products staff members.
                <br />
                Customer portal access is available separately for pet owners.
              </Typography>
            </Paper>
          </Fade>
        </Box>
      </Container>
    </Box>
  );
};

export default StaffLogin; 