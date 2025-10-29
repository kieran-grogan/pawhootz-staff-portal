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
  appName: 'Staff Portal',
  companyName: 'Acme Pet Care',
  shortName: 'Acme',
  tagline: 'Pet Care',
  logo: {
    light: '/assets/branding/logo-light.svg',
    dark: '/assets/branding/logo-dark.svg',
    altText: 'Acme Pet Care'
  },
  colors: {
    primary: {
      main: '#1f4b99',
      light: '#4c6fc0',
      dark: '#17356d',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#e86c3a',
      light: '#f28c61',
      dark: '#c4542a',
      contrastText: '#ffffff'
    },
    accents: ['#2dd4bf', '#facc15', '#94a3b8', '#6366f1'],
    gradients: {
      primary: 'linear-gradient(135deg, #1f4b99 0%, #345dad 100%)',
      action: 'linear-gradient(135deg, #e86c3a 0%, #f59f58 100%)',
      surface: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
      drawer: 'linear-gradient(145deg, #132a4d 0%, #1f4b99 60%, #345dad 100%)',
      dottedBackground: '#1f4b99',
      frontDeskHero: 'linear-gradient(135deg, #1f4b99 0%, #17356d 100%)'
    }
  },
  copy: {
    loginHeadline: 'Welcome to the Staff Portal',
    loginBlurb: 'Secure access for team members to manage appointments, contacts, and day-to-day operations.',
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
