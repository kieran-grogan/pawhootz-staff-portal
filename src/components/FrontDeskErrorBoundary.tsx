import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';

interface FrontDeskErrorBoundaryProps {
  children: React.ReactNode;
}

interface FrontDeskErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class FrontDeskErrorBoundary extends React.Component<FrontDeskErrorBoundaryProps, FrontDeskErrorBoundaryState> {
  state: FrontDeskErrorBoundaryState = {
    hasError: false,
    error: undefined
  };

  static getDerivedStateFromError(error: Error): FrontDeskErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Front Desk error boundary caught an error:', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <Container maxWidth="md" sx={{ py: 8 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 2,
              p: 4,
              borderRadius: 3,
              bgcolor: 'background.paper',
              boxShadow: 4
            }}
          >
            <Typography variant="h5" component="h1" fontWeight={600}>
              Something went wrong loading the Front Desk
            </Typography>
            {this.state.error && (
              <Typography variant="body2" color="text.secondary">
                {this.state.error.message}
              </Typography>
            )}
            <Typography variant="body2" color="text.secondary">
              Please try again. If the problem persists, reload the page or contact support.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="contained" color="primary" onClick={this.handleRetry}>
                Try Again
              </Button>
              <Button
                variant="outlined"
                color="primary"
                onClick={() => window.location.replace('/login')}
              >
                Go to Login
              </Button>
            </Box>
          </Box>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default FrontDeskErrorBoundary;
