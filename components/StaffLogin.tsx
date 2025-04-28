import React from 'react';
import { Box, Button, Typography, Paper, Container } from '@mui/material';
import { getAuthorizationUrl } from '../services/oauth.service';

const StaffLogin: React.FC = () => {
  const handleLogin = () => {
    // Redirect to GoHighLevel OAuth authorization URL
    window.location.href = getAuthorizationUrl();
  };

  return (
    <Container maxWidth="sm">
      <Box 
        sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center',
          minHeight: '100vh',
          justifyContent: 'center',
          py: 4
        }}
      >
        <Paper 
          elevation={3} 
          sx={{ 
            p: 4, 
            width: '100%', 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center',
            borderRadius: 2
          }}
        >
          <Box 
            sx={{ 
              mb: 4, 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center' 
            }}
          >
            <img 
              src="https://storage.googleapis.com/msgsndr/mGAU84INytusQO0Fo5P9/media/67dd91d1e4e645daae873fe7.png" 
              alt="Champion Dog Products" 
              style={{ 
                height: '80px', 
                marginBottom: '24px' 
              }} 
            />
            <Typography 
              variant="h5" 
              component="h1" 
              sx={{ 
                fontWeight: 700, 
                color: '#003087',
                textAlign: 'center'
              }}
            >
              Staff Portal Login
            </Typography>
            <Typography 
              variant="body1" 
              sx={{ 
                mt: 2, 
                mb: 4, 
                color: 'text.secondary',
                textAlign: 'center'
              }}
            >
              Please log in with your GoHighLevel account to access the staff dashboard.
            </Typography>
          </Box>
          
          <Button
            variant="contained"
            size="large"
            onClick={handleLogin}
            sx={{
              bgcolor: '#003087',
              '&:hover': {
                bgcolor: '#00246e'
              },
              py: 1.5,
              px: 4,
              borderRadius: 2,
              fontSize: '1rem',
              fontWeight: 600,
              textTransform: 'none',
              minWidth: '200px',
              mt: 2
            }}
          >
            Login with GoHighLevel
          </Button>
        </Paper>
        
        <Typography 
          variant="body2" 
          sx={{ 
            mt: 4, 
            color: 'text.secondary',
            textAlign: 'center'
          }}
        >
          This portal is for authorized staff only. If you're a customer, please use the customer portal.
        </Typography>
      </Box>
    </Container>
  );
};

export default StaffLogin; 