import { alpha, createTheme, darken, lighten } from '@mui/material/styles';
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

const fallbackGradients: Record<string, string> = {
  primary: 'linear-gradient(135deg, #5a2d91 0%, #f36f21 100%)',
  action: 'linear-gradient(135deg, #5a2d91 0%, #f36f21 100%)',
  surface: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
  drawer: 'linear-gradient(145deg, #3c1f66 0%, #5a2d91 50%, #f36f21 100%)'
};

const customGradients = {
  ...fallbackGradients,
  ...colors?.gradients
};

const primaryPalette = {
  main: colors?.primary?.main ?? '#5a2d91',
  light: colors?.primary?.light ?? '#7d48c2',
  dark: colors?.primary?.dark ?? '#3c1f66',
  contrastText: colors?.primary?.contrastText ?? '#ffffff'
};

const secondaryPalette = {
  main: colors?.secondary?.main ?? '#f36f21',
  light: colors?.secondary?.light ?? '#ff904f',
  dark: colors?.secondary?.dark ?? '#c45418',
  contrastText: colors?.secondary?.contrastText ?? '#ffffff'
};

const accentTeal = colors?.accents?.[0] ?? '#2dd4bf';
const accentAmber = colors?.accents?.[1] ?? '#f5a524';
const accentSlate = colors?.accents?.[2] ?? '#94a3b8';
const accentIndigo = colors?.accents?.[3] ?? primaryPalette.main;

const successPalette = {
  main: accentTeal,
  light: lighten(accentTeal, 0.15),
  dark: darken(accentTeal, 0.2),
  contrastText: '#ffffff'
};

const warningPalette = {
  main: accentAmber,
  light: lighten(accentAmber, 0.15),
  dark: darken(accentAmber, 0.2),
  contrastText: '#ffffff'
};

const infoPalette = {
  main: accentIndigo,
  light: lighten(accentIndigo, 0.15),
  dark: darken(accentIndigo, 0.2),
  contrastText: '#ffffff'
};

const successSurface = alpha(successPalette.main, 0.12);
const warningSurface = alpha(warningPalette.main, 0.12);
const infoSurface = alpha(infoPalette.main, 0.12);

const primaryGradient = customGradients.primary ?? `linear-gradient(135deg, ${primaryPalette.main} 0%, ${secondaryPalette.main} 100%)`;
const actionGradient = customGradients.action ?? primaryGradient;

export const theme = createTheme({
  customGradients,
  palette: {
    mode: 'light',
    primary: primaryPalette,
    secondary: secondaryPalette,
    error: {
      main: '#d32f2f',
      light: '#ef5350',
      dark: '#c62828',
      contrastText: '#ffffff'
    },
    warning: warningPalette,
    info: infoPalette,
    success: successPalette,
    background: {
      default: '#fdf7f2',
      paper: '#ffffff'
    },
    text: {
      primary: '#2b1e38',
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
        containedPrimary: ({ theme: muiTheme }) => ({
          backgroundColor: muiTheme.palette.primary.main,
          backgroundImage: 'none',
          color: muiTheme.palette.primary.contrastText,
          '&:hover': {
            backgroundColor: muiTheme.palette.secondary.main,
            backgroundImage: 'none'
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
        }),
        filledSuccess: {
          backgroundColor: successSurface,
          color: successPalette.main
        },
        filledWarning: {
          backgroundColor: warningSurface,
          color: warningPalette.main
        },
        filledInfo: {
          backgroundColor: infoSurface,
          color: infoPalette.main
        }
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
          background: primaryGradient
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        outlined: {
          borderColor: alpha(accentSlate, 0.2)
        }
      }
    }
  }
});

export default theme;
