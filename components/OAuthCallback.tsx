import React, { useEffect, useState, useRef } from 'react';
import { Box, CircularProgress, Typography, Container, Alert, Button, Link } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { exchangeCodeForToken, saveTokens } from '@/services/oauth.service';
import { StaffRole, useStaffAuth } from '@/contexts/StaffAuthContext';

const OAuthCallback: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useStaffAuth();
  const hasProcessed = useRef<boolean>(false); // Track if we've already processed
  const isProcessing = useRef<boolean>(false); // Track if processing is in progress

  useEffect(() => {
    const handleCallback = async () => {
      // Prevent re-running if already processed or processing
      if (hasProcessed.current || isProcessing.current) {
        return;
      }

      isProcessing.current = true; // Mark as processing

      try {
        // Get the authorization code from the URL parameters
        const queryParams = new URLSearchParams(location.search);
        const code = queryParams.get('code');
        const errorParam = queryParams.get('error');
        const errorDescription = queryParams.get('error_description');
        
        // Handle error from OAuth provider
        if (errorParam) {
          console.error('OAuth error:', errorParam, errorDescription);
          throw new Error(errorDescription || `Authentication error: ${errorParam}`);
        }
        
        if (!code) {
          throw new Error('No authorization code received from GoHighLevel');
        }
        
        console.log('Authorization code received, exchanging for token...');
        
        // Exchange the code for access and refresh tokens
        const tokenData = await exchangeCodeForToken(code);
        
        if (!tokenData || !tokenData.access_token) {
          throw new Error('Invalid token data received');
        }
        
        console.log('Token received successfully', tokenData);
        
        // Save the tokens to localStorage
        saveTokens(tokenData);
        
        // Update the authentication state
        setAuth(true);
        
        // Mark as successfully processed
        hasProcessed.current = true;
        
        // Clear the URL parameters to prevent re-processing on navigation
        window.history.replaceState({}, document.title, window.location.pathname);
        
        const storedRole = localStorage.getItem('staff_role') as StaffRole | null;
        const roleTarget = storedRole === 'frontdesk'
          ? '/frontdesk/queue'
          : storedRole === 'groomer'
            ? '/dashboard'
            : '/select-role';

        setTimeout(() => {
          navigate(roleTarget);
        }, 800);
      } catch (err: any) {
        console.error('OAuth callback error:', err);
        
        // Extract detailed error message if available
        let errorMessage = 'Failed to authenticate with GoHighLevel';
        
        if (err.response && err.response.data) {
          const responseData = err.response.data;
          if (responseData.message) {
            errorMessage = typeof responseData.message === 'string' 
              ? responseData.message 
              : Array.isArray(responseData.message) 
                ? responseData.message.join(', ') 
                : 'API Error: ' + JSON.stringify(responseData);
          } else if (responseData.error) {
            errorMessage = `${responseData.error}: ${responseData.error_description || 'Unknown error'}`;
          }
        } else if (err.message) {
          errorMessage = err.message;
        }
        
        setError(errorMessage);
        setLoading(false);
        hasProcessed.current = true; // Mark as processed (even if failed)
      } finally {
        isProcessing.current = false; // Mark processing finished
      }
    };
    
    handleCallback();
  }, [location.search, navigate, setAuth]); // Include necessary dependencies but refs prevent duplicate calls

  const handleRetry = () => {
    window.location.href = '/login';
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '70vh'
      }}>
        {loading ? (
          <>
            <CircularProgress size={60} color="primary" sx={{ mb: 3 }} />
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
              Completing authentication...
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
              We're connecting to your GoHighLevel account. You'll be redirected to the dashboard shortly.
            </Typography>
          </>
        ) : error ? (
          <>
            <Alert severity="error" sx={{ width: '100%', mb: 3 }}>
              {error}
            </Alert>
            <Typography variant="body2" component="div" sx={{ mb: 3, textAlign: 'center' }}>
              There was a problem authenticating with GoHighLevel. This could be due to:
              <ul style={{ textAlign: 'left', marginTop: '12px' }}>
                <li>Expired authentication code</li>
                <li>Misconfigured OAuth settings</li>
                <li>Incorrect redirect URI</li>
                <li>Missing required permissions</li>
              </ul>
            </Typography>
            <Button 
              variant="contained" 
              color="primary" 
              onClick={handleRetry}
              sx={{ mt: 2 }}
            >
              Try Again
            </Button>
            <Typography variant="body2" sx={{ mt: 3 }}>
              <Link href="/portal">Return to Customer Portal</Link>
            </Typography>
          </>
        ) : null}
      </Box>
    </Container>
  );
};

export default OAuthCallback; 
