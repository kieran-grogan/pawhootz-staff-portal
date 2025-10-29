import React from 'react';
import { Box, Chip, Tooltip, Stack, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';

import {
  Schedule,
  FitnessCenter,
  AccessTime,
  School,
  MoneyOff,
  Pets,
  SmokeFree,
  Groups,
  MedicalServices,
  DirectionsRun,
  SentimentVeryDissatisfied,
  Warning,
  Schedule as ThreeHour,
  Favorite,
  EventBusy,
  CallMissed,
  Restaurant,
  CardGiftcard,
  Healing,
  MedicationLiquid,
  Hotel,
  VisibilityOff,
  Psychology,
  NewReleases,
  Flag,
  Phone,
  LocalLaundryService,
  Business,
  VaccinesOutlined,
  PlayArrow,
  HomeWork
} from '@mui/icons-material';

// Icon mapping based on the Gingr system images provided by the user
export const PET_ICON_MAPPING = {
  // Time-based icons
  'two_hour_dog': { 
    icon: Schedule, 
    tone: 'info',
    label: 'Two Hour Dog' 
  },
  'one_hour_dog': { 
    icon: AccessTime, 
    tone: 'error',
    label: 'One Hour Dog' 
  },
  'three_hour_dog': { 
    icon: ThreeHour, 
    tone: 'secondary',
    label: 'Three Hour Dog' 
  },
  'four_hour_dog': { 
    icon: Schedule, 
    tone: 'warning',
    label: 'Four Hour Dog' 
  },

  // Behavioral icons
  'fighter': { 
    icon: FitnessCenter, 
    tone: 'error',
    label: 'Fighter' 
  },
  'small_dog_play_group': { 
    icon: Groups, 
    tone: 'neutral',
    label: 'Small Dog Play Group' 
  },
  'large_dog_playgroup': { 
    icon: Pets, 
    tone: 'success',
    label: 'Large Dog Playgroup' 
  },
  'humper_status': { 
    icon: Psychology, 
    tone: 'success',
    label: 'Humper Status' 
  },

  // Training and Services
  'first_time_grooming': { 
    icon: School, 
    tone: 'warning',
    label: 'First Time Grooming' 
  },
  'training_client': { 
    icon: DirectionsRun, 
    tone: 'info',
    label: 'Training Client' 
  },
  'board_and_train': { 
    icon: HomeWork, 
    tone: 'info',
    label: 'Board and Train' 
  },
  'yellow_training': { 
    icon: School, 
    tone: 'warning',
    label: 'Yellow Training' 
  },

  // Special Care
  'needs_to_be_muzzled': { 
    icon: SmokeFree, 
    tone: 'warning',
    label: 'Needs to be Muzzled' 
  },
  'needs_meds': { 
    icon: MedicalServices, 
    tone: 'error',
    label: 'Needs Meds' 
  },
  'needs_to_be_cage_dry': { 
    icon: LocalLaundryService, 
    tone: 'warning',
    label: 'Needs to be Cage Dry' 
  },
  'injury': { 
    icon: Healing, 
    tone: 'error',
    label: 'Injury' 
  },
  'upper_respiratory': { 
    icon: MedicationLiquid, 
    tone: 'error',
    label: 'Upper Respiratory' 
  },
  'gastrointestinal_gi': { 
    icon: MedicalServices, 
    tone: 'error',
    label: 'Gastrointestinal GI' 
  },
  'papilloma': { 
    icon: VaccinesOutlined, 
    tone: 'error',
    label: 'Papilloma' 
  },

  // Behavioral Management
  'bark_collar_approved': { 
    icon: VaccinesOutlined, 
    tone: 'success',
    label: 'Bark Collar Approved' 
  },
  'e_collar': { 
    icon: PlayArrow, 
    tone: 'error',
    label: 'E-Collar' 
  },
  'reintegration': { 
    icon: NewReleases, 
    tone: 'secondary',
    label: 'Reintegration' 
  },
  'behavior_action_plan': { 
    icon: Psychology, 
    tone: 'warning',
    label: 'Behavior Action Plan' 
  },

  // Status and Alerts
  'yellow_flagged': { 
    icon: Flag, 
    tone: 'warning',
    label: 'Yellow Flagged' 
  },
  'red_flagged_dnr': { 
    icon: Flag, 
    tone: 'error',
    label: 'Red Flagged - DNR' 
  },
  'late_to_appointments': { 
    icon: AccessTime, 
    tone: 'error',
    label: 'Late To Appointments' 
  },
  'no_call_no_show': { 
    icon: CallMissed, 
    tone: 'error',
    label: 'No Call No Show' 
  },
  'eye_of_the_storm': { 
    icon: VisibilityOff, 
    tone: 'secondary',
    label: 'Eye of the storm' 
  },

  // Special Services
  'discount': { 
    icon: MoneyOff, 
    tone: 'success',
    label: 'Discount' 
  },
  'one_time_no_charge_fee': { 
    icon: CardGiftcard, 
    tone: 'info',
    label: '1Time No Charge Fee' 
  },
  'gets_a_kong': { 
    icon: Restaurant, 
    tone: 'success',
    label: 'Gets a Kong' 
  },
  'gets_a_treat': { 
    icon: CardGiftcard, 
    tone: 'info',
    label: 'Gets a Treat' 
  },
  'poop_eater': { 
    icon: Restaurant, 
    tone: 'neutral',
    label: 'Poop Eater' 
  },

  // Accommodation
  'no_bed_blanket': { 
    icon: Hotel, 
    tone: 'error',
    label: 'NO BED / BLANKET' 
  },
  'grooming_waitlist': { 
    icon: Schedule, 
    tone: 'warning',
    label: 'Grooming Waitlist' 
  },
  'mobile_waitlist': { 
    icon: Business, 
    tone: 'error',
    label: 'Mobile Waitlist' 
  },

  // New/First Time
  'first_time_daycare': { 
    icon: NewReleases, 
    tone: 'info',
    label: 'First Time Daycare' 
  },
  'first_time_boarder': { 
    icon: NewReleases, 
    tone: 'success',
    label: 'First Time Boarder' 
  },
  'former_ootw': { 
    icon: Favorite, 
    tone: 'success',
    label: 'Former OOTW' 
  },

  // Age-based
  'under_6_months': { 
    icon: Pets, 
    tone: 'secondary',
    label: 'Under 6 Months' 
  },

  // Rewards/Membership
  'rewards_member': { 
    icon: CardGiftcard, 
    tone: 'info',
    label: 'Rewards Member' 
  },

  // Management Approval
  'need_mgmt_approval': { 
    icon: Phone, 
    tone: 'error',
    label: 'Need Mgmt. approval' 
  }
};

// Type definitions
type IconTone = 'info' | 'success' | 'warning' | 'error' | 'secondary' | 'neutral';

export interface PetIconData {
  icon: React.ComponentType;
  tone: IconTone;
  label: string;
}

export interface PetIconsProps {
  petData: any; // Pet record from custom object
  size?: 'small' | 'medium' | 'large';
  maxIcons?: number;
  variant?: 'chip' | 'icon' | 'minimal';
}

const PetIcons: React.FC<PetIconsProps> = ({ 
  petData, 
  size = 'small', 
  maxIcons = 5,
  variant = 'chip'
}) => {
  if (!petData) return null;

  const theme = useTheme();

  const resolveTone = (tone: IconTone) => {
    switch (tone) {
      case 'info': {
        const base = theme.palette.info.main;
        return { color: base, bg: alpha(base, 0.12), border: alpha(base, 0.4) };
      }
      case 'success': {
        const base = theme.palette.success.main;
        return { color: base, bg: alpha(base, 0.12), border: alpha(base, 0.4) };
      }
      case 'warning': {
        const base = theme.palette.warning.main;
        return { color: base, bg: alpha(base, 0.15), border: alpha(base, 0.4) };
      }
      case 'error': {
        const base = theme.palette.error.main;
        return { color: base, bg: alpha(base, 0.12), border: alpha(base, 0.4) };
      }
      case 'secondary': {
        const base = theme.palette.secondary.main;
        return { color: base, bg: alpha(base, 0.12), border: alpha(base, 0.4) };
      }
      case 'neutral':
      default: {
        const base = theme.palette.text.secondary;
        return { color: base, bg: alpha(base, 0.12), border: alpha(base, 0.3) };
      }
    }
  };

  // Extract active icons from pet data
  const activeIcons: Array<{ key: string; data: PetIconData }> = [];

  // Check each possible icon field in the pet data
  Object.keys(PET_ICON_MAPPING).forEach(iconKey => {
    // Convert snake_case to the format that might be used in the pet record
    const fieldKey = iconKey; // Adjust this based on your actual field naming
    
    // Check if this icon is flagged as active in the pet record
    // This will need to be adjusted based on your actual pet record structure
    if (petData[fieldKey] === 'yes' || petData[fieldKey] === true || petData[fieldKey] === 'true') {
      activeIcons.push({
        key: iconKey,
        data: PET_ICON_MAPPING[iconKey]
      });
    }
  });

  // Limit the number of displayed icons
  const displayIcons = activeIcons.slice(0, maxIcons);
  const remainingCount = activeIcons.length - displayIcons.length;

  if (displayIcons.length === 0) return null;

  const getIconSize = () => {
    switch (size) {
      case 'small': return { width: 16, height: 16 };
      case 'medium': return { width: 20, height: 20 };
      case 'large': return { width: 24, height: 24 };
      default: return { width: 16, height: 16 };
    }
  };

  const getChipSize = () => {
    switch (size) {
      case 'small': return 'small' as const;
      case 'medium': return 'medium' as const;
      case 'large': return 'medium' as const;
      default: return 'small' as const;
    }
  };

  if (variant === 'minimal') {
    return (
      <Stack direction="row" spacing={0.5} alignItems="center">
        {displayIcons.map(({ key, data }) => {
          const IconComponent = data.icon;
          const toneStyles = resolveTone(data.tone);
          return (
            <Tooltip key={key} title={data.label} placement="top">
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: getIconSize().width + 4,
                  height: getIconSize().height + 4,
                  borderRadius: '50%',
                  backgroundColor: toneStyles.bg,
                  color: toneStyles.color
                }}
              >
                <IconComponent sx={{ fontSize: getIconSize().width }} />
              </Box>
            </Tooltip>
          );
        })}
        {remainingCount > 0 && (
          <Chip
            label={`+${remainingCount}`}
            size={getChipSize()}
            sx={{
              backgroundColor: alpha(theme.palette.text.primary, 0.1),
              color: theme.palette.text.secondary,
              height: getIconSize().height + 4,
              '& .MuiChip-label': { px: 0.5, fontSize: '0.7rem' }
            }}
          />
        )}
      </Stack>
    );
  }

  if (variant === 'icon') {
    return (
      <Stack direction="row" spacing={0.5} alignItems="center">
        {displayIcons.map(({ key, data }) => {
          const IconComponent = data.icon;
          const toneStyles = resolveTone(data.tone);
          return (
            <Tooltip key={key} title={data.label} placement="top">
              <IconComponent 
                sx={{ 
                  fontSize: getIconSize().width,
                  color: toneStyles.color
                }} 
              />
            </Tooltip>
          );
        })}
        {remainingCount > 0 && (
          <Chip
            label={`+${remainingCount}`}
            size={getChipSize()}
            sx={{
              backgroundColor: alpha(theme.palette.text.primary, 0.1),
              color: theme.palette.text.secondary,
              height: getIconSize().height,
              '& .MuiChip-label': { px: 0.5, fontSize: '0.7rem' }
            }}
          />
        )}
      </Stack>
    );
  }

  // Default: chip variant
  return (
    <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
      {displayIcons.map(({ key, data }) => {
        const IconComponent = data.icon;
        const toneStyles = resolveTone(data.tone);
        return (
          <Tooltip key={key} title={data.label} placement="top">
            <Chip
              icon={<IconComponent sx={{ fontSize: `${getIconSize().width}px !important` }} />}
              label={size === 'large' ? data.label : ''}
              size={getChipSize()}
              sx={{
                backgroundColor: toneStyles.bg,
                color: toneStyles.color,
                border: `1px solid ${toneStyles.border}`,
                '& .MuiChip-icon': {
                  color: toneStyles.color
                },
                '& .MuiChip-label': {
                  fontSize: size === 'small' ? '0.7rem' : '0.8rem',
                  fontWeight: 600
                }
              }}
            />
          </Tooltip>
        );
      })}
      {remainingCount > 0 && (
        <Tooltip title={`${remainingCount} more icons`} placement="top">
          <Chip
            label={`+${remainingCount}`}
            size={getChipSize()}
            sx={{
              backgroundColor: alpha(theme.palette.text.primary, 0.1),
              color: theme.palette.text.secondary,
              '& .MuiChip-label': { fontSize: '0.7rem', fontWeight: 600 }
            }}
          />
        </Tooltip>
      )}
    </Stack>
  );
};

export default PetIcons; 
