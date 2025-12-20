export type BoardingCalendarIconKey = 'cottage' | 'village' | 'cabin' | 'pets';

export type BoardingCalendarColorToken =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'info'
  | 'accent0'
  | 'accent1'
  | 'accent2'
  | 'accent3';

export interface BoardingCalendarColorSettings {
  base?: string;
  gradient?: string;
  roof?: string;
  progress?: string;
  chipBackground?: string;
}

export interface BoardingCalendarConfigEntry {
  id: string;
  label: string;
  icon?: BoardingCalendarIconKey;
  colorToken?: BoardingCalendarColorToken;
  colors?: BoardingCalendarColorSettings;
}

export interface ClientBrandingConfig {
  appName: string;
  companyName: string;
  shortName: string;
  tagline?: string;
  logo: {
    light: string;
    dark?: string;
    altText: string;
  };
  colors: {
    primary: {
      main: string;
      light: string;
      dark: string;
      contrastText: string;
    };
    secondary: {
      main: string;
      light: string;
      dark: string;
      contrastText: string;
    };
    accents: string[];
    gradients: Record<string, string>;
  };
  copy: {
    loginHeadline: string;
    loginBlurb: string;
    authWarning: string;
    loginCtaLabel: string;
    featureList: string[];
    roleCards: Record<
      string,
      {
        title: string;
        subtitle: string;
        description: string;
        segmentLabel?: string;
      }
    >;
  };
  oauth: {
    redirectUri?: string;
    clientId?: string;
    clientSecret?: string;
    providerLabel?: string;
  };
  schema: {
    locationId?: string;
    associationIds?: Record<string, string>;
    customFieldKeys?: Record<string, string>;
    petIconFieldKeys?: Record<string, string>;
  };
  modules?: {
    boarding?: {
      calendars: BoardingCalendarConfigEntry[];
    };
  };
}

export const clientConfig: ClientBrandingConfig = {
  appName: 'PawHootz Staff Portal',
  companyName: 'PawHootz Pet Resort',
  shortName: 'PawHootz',
  tagline: 'Pet Resort',
  logo: {
    light: '/assets/pawhootz-logo-gradient.png',
    dark: '/assets/pawhootz-logo-gradient.png',
    altText: 'PawHootz Pet Resort'
  },
  colors: {
    primary: {
      main: '#5a2d91',
      light: '#7d48c2',
      dark: '#3c1f66',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#f36f21',
      light: '#ff904f',
      dark: '#c45418',
      contrastText: '#ffffff'
    },
    accents: ['#2dd4bf', '#f5a524', '#94a3b8', '#5a2d91'],
    gradients: {
      primary: 'linear-gradient(135deg, #5a2d91 0%, #f36f21 100%)',
      action: 'linear-gradient(135deg, #5a2d91 0%, #f36f21 100%)',
      surface: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
      drawer: 'linear-gradient(145deg, #3c1f66 0%, #5a2d91 50%, #f36f21 100%)',
      card: 'linear-gradient(90deg, #5a2d91 0%, #f36f21 100%)',
      dottedBackground: '#5a2d91',
      frontDeskHero: 'linear-gradient(135deg, #5a2d91 0%, #f36f21 100%)'
    }
  },
  copy: {
    loginHeadline: 'Welcome to PawHootz',
    loginBlurb: 'Secure access for team members to manage arrivals, schedules, and day-to-day operations.',
    authWarning: 'This portal is restricted to authorized staff members. Customer access is provided through the client portal.',
    loginCtaLabel: 'Sign in',
    featureList: [
      'Review daily schedules and assignments',
      'Access client and pet information',
      'Track notes and timeline activity',
      'Coordinate across all locations'
    ],
    roleCards: {
      frontdesk: {
        title: 'Front Desk',
        subtitle: 'Manage arrivals, check-ins, and client communications in one view.',
        description: 'Live schedule | Notes & follow-ups | Optimized for tablets',
        segmentLabel: 'Client Operations'
      },
      groomer: {
        title: 'Grooming',
        subtitle: 'Stay on top of today\'s queue, pet profiles, and grooming progress.',
        description: 'Service statuses | Pet details | Back-of-house friendly',
        segmentLabel: 'Service Operations'
      }
    }
  },
  oauth: {
    providerLabel: 'GoHighLevel'
  },
  schema: {
    associationIds: {},
    customFieldKeys: {},
    petIconFieldKeys: {}
  },
  modules: {
    boarding: {
      calendars: [
        {
          id: 'GmhrXLC9VYsmFNLXWg1x',
          label: 'North Wing',
          icon: 'cottage',
          colorToken: 'accent1'
        },
        {
          id: 'Mio0TwZKlZRwXEQIJ1FC',
          label: 'Central Wing',
          icon: 'village',
          colorToken: 'accent0'
        },
        {
          id: 'RPGNTsMRo8yJpuALjPOM',
          label: 'South Wing',
          icon: 'cabin',
          colorToken: 'accent3'
        }
      ]
    }
  }
};

export type RoleCopy = ClientBrandingConfig['copy']['roleCards'][string];
