import { alpha, createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#003087',
      light: '#004ca3',
      dark: '#002766',
      contrastText: '#ffffff'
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
