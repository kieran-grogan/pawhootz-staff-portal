import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { StaffAuthProvider } from './contexts/StaffAuthContext';
import theme from './theme';

const rootElement = document.getElementById('root')!;

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <StaffAuthProvider>
          <App />
        </StaffAuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
); 