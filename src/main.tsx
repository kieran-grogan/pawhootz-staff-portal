import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { StaffAuthProvider } from '@/contexts/StaffAuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import theme from './theme';
// Import custom element guard to prevent redefinition errors
import './utils/customElementGuard';

const rootElement = document.getElementById('root')!;

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <StaffAuthProvider>
            <App />
          </StaffAuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>
); 
