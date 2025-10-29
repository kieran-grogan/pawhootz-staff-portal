import { alpha, createTheme } from '@mui/material/styles';
import { clientConfig } from '@/config/clientConfig';

declare module '@mui/material/styles' {
  interface Theme {
    customGradients: Record<string, string>;
  }
  interface ThemeOptions {
    customGradients?: Record<string, string>;
  }
}

const { colors } = clientConfig;

export const theme = createTheme({
  customGradients: colors.gradients,
  palette: {
    mode: 'light',
    primary: {
      main: colors.primary.main,
      light: colors.primary.light,
      dark: colors.primary.dark,
      contrastText: colors.primary.contrastText
    },
    secondary: {
      main: colors.secondary.main,
      light: colors.secondary.light,
      dark: colors.secondary.dark,
      contrastText: colors.secondary.contrastText
    },
    error: {
      main: '#d32f2f',
      light: '#ef5350',
      dark: '#c62828',
      contrastText: '#ffffff'
    },
    warning: {
      main: '#ed6c02',
      light: '#ff9800',
      dark: '#e65100',
      contrastText: '#ffffff'
    },
    info: {
      main: '#0288d1',
      light: '#03a9f4',
      dark: '#01579b',
      contrastText: '#ffffff'
    },
    success: {
      main: '#2e7d32',
      light: '#4caf50',
      dark: '#1b5e20',
      contrastText: '#ffffff'
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff'
    },
    text: {
      primary: 'rgba(0, 0, 0, 0.87)',
      secondary: 'rgba(0, 0, 0, 0.6)'
    }
  },
  shape: {
    borderRadius: 10
  },
  spacing: 4,
  typography: {
    h6: {
      fontWeight: 600,
      letterSpacing: '0.02em'
    },
    button: {
      textTransform: 'none',
      fontWeight: 700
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
        })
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
    }
  }
});

export default theme;
