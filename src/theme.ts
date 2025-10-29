import { alpha, createTheme } from '@mui/material/styles';

// PawHootz brand theme
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      // Secondary brand color used for primary actions (purple)
      main: '#5a2d91',
      light: '#7d48c2',
      dark: '#3c1f66',
      contrastText: '#FFFFFF'
    },
    secondary: {
      // Primary brand accent (orange)
      main: '#f36f21',
      light: '#ff904f',
      dark: '#c45418',
      contrastText: '#FFFFFF'
    },
    error: {
      main: '#d32f2f',
      light: '#ef5350',
      dark: '#c62828',
      contrastText: '#ffffff'
    },
    warning: {
      main: '#f5a524',
      light: '#fdd36c',
      dark: '#c17c13',
      contrastText: '#ffffff'
    },
    info: {
      main: '#5a2d91',
      light: '#7d48c2',
      dark: '#3c1f66',
      contrastText: '#ffffff'
    },
    success: {
      main: '#2e7d32',
      light: '#4caf50',
      dark: '#1b5e20',
      contrastText: '#ffffff'
    },
    background: {
      default: '#fdf7f2', // warm off-white
      paper: '#FFFFFF'
    },
    text: {
      primary: '#2b1e38', // dark purple-gray
      secondary: '#6f6582'
    }
  },
  shape: {
    borderRadius: 10
  },
  spacing: 4,
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, sans-serif',
    h1: { fontSize: '2.5rem', fontWeight: 600 },
    h2: { fontSize: '2rem', fontWeight: 600 },
    h3: { fontSize: '1.5rem', fontWeight: 600 },
    body1: { fontSize: '1rem', lineHeight: 1.5 },
    h6: {
      fontWeight: 600,
      letterSpacing: '0.02em'
    },
    button: {
      textTransform: 'none',
      fontWeight: 500
    }
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
        size: 'medium'
      },
      styleOverrides: {
        root: ({ theme: muiTheme }) => ({
          borderRadius: muiTheme.shape.borderRadius,
          fontWeight: muiTheme.typography.button?.fontWeight,
          '&:focus-visible': {
            outline: `3px solid ${alpha(muiTheme.palette.primary.main, 0.32)}`,
            outlineOffset: 2
          }
        }),
        containedPrimary: {
          background: 'linear-gradient(135deg, #5a2d91 0%, #f36f21 100%)',
          color: '#FFFFFF',
          '&:hover': {
            background: 'linear-gradient(135deg, #3c1f66 0%, #c45418 100%)'
          }
        }
      }
    },
    MuiCard: {
      defaultProps: {
        elevation: 2
      },
      styleOverrides: {
        root: ({ theme: muiTheme }) => ({
          borderRadius: muiTheme.shape.borderRadius
        })
      }
    },
    MuiChip: {
      defaultProps: {
        size: 'small'
      },
      styleOverrides: {
        root: ({ theme: muiTheme }) => ({
          borderRadius: muiTheme.shape.borderRadius,
          fontWeight: 600
        })
      }
    },
    MuiAlert: {
      defaultProps: {
        variant: 'filled'
      },
      styleOverrides: {
        root: ({ theme: muiTheme }) => ({
          paddingTop: muiTheme.spacing(1.5),
          paddingBottom: muiTheme.spacing(1.5),
          borderRadius: muiTheme.shape.borderRadius
        })
      }
    },
    MuiSkeleton: {
      styleOverrides: {
        root: ({ theme: muiTheme }) => ({
          borderRadius: muiTheme.shape.borderRadius / 2
        })
      }
    },
    MuiAppBar: {
      styleOverrides: {
        colorPrimary: {
          background: 'linear-gradient(135deg, #5a2d91 0%, #f36f21 100%)'
        }
      }
    }
  }
});

export default theme;
