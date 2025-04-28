import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import { StaffAuthProvider } from '../contexts/StaffAuthContext';
import { ThemeProvider, createTheme } from '@mui/material/styles';

const rootElement = document.getElementById('root')!;
const theme = createTheme();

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