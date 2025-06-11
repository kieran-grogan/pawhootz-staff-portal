import React from 'react';
import { Box, Chip, Tooltip, Stack } from '@mui/material';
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
    color: '#2196f3', 
    bgColor: 'rgba(33, 150, 243, 0.1)',
    label: 'Two Hour Dog' 
  },
  'one_hour_dog': { 
    icon: AccessTime, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'One Hour Dog' 
  },
  'three_hour_dog': { 
    icon: ThreeHour, 
    color: '#9c27b0', 
    bgColor: 'rgba(156, 39, 176, 0.1)',
    label: 'Three Hour Dog' 
  },
  'four_hour_dog': { 
    icon: Schedule, 
    color: '#ff6f00', 
    bgColor: 'rgba(255, 111, 0, 0.1)',
    label: 'Four Hour Dog' 
  },

  // Behavioral icons
  'fighter': { 
    icon: FitnessCenter, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'Fighter' 
  },
  'small_dog_play_group': { 
    icon: Groups, 
    color: '#795548', 
    bgColor: 'rgba(121, 85, 72, 0.1)',
    label: 'Small Dog Play Group' 
  },
  'large_dog_playgroup': { 
    icon: Pets, 
    color: '#4caf50', 
    bgColor: 'rgba(76, 175, 80, 0.1)',
    label: 'Large Dog Playgroup' 
  },
  'humper_status': { 
    icon: Psychology, 
    color: '#4caf50', 
    bgColor: 'rgba(76, 175, 80, 0.1)',
    label: 'Humper Status' 
  },

  // Training and Services
  'first_time_grooming': { 
    icon: School, 
    color: '#ff9800', 
    bgColor: 'rgba(255, 152, 0, 0.1)',
    label: 'First Time Grooming' 
  },
  'training_client': { 
    icon: DirectionsRun, 
    color: '#2196f3', 
    bgColor: 'rgba(33, 150, 243, 0.1)',
    label: 'Training Client' 
  },
  'board_and_train': { 
    icon: HomeWork, 
    color: '#2196f3', 
    bgColor: 'rgba(33, 150, 243, 0.1)',
    label: 'Board and Train' 
  },
  'yellow_training': { 
    icon: School, 
    color: '#ffeb3b', 
    bgColor: 'rgba(255, 235, 59, 0.1)',
    label: 'Yellow Training' 
  },

  // Special Care
  'needs_to_be_muzzled': { 
    icon: SmokeFree, 
    color: '#ff9800', 
    bgColor: 'rgba(255, 152, 0, 0.1)',
    label: 'Needs to be Muzzled' 
  },
  'needs_meds': { 
    icon: MedicalServices, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'Needs Meds' 
  },
  'needs_to_be_cage_dry': { 
    icon: LocalLaundryService, 
    color: '#ff9800', 
    bgColor: 'rgba(255, 152, 0, 0.1)',
    label: 'Needs to be Cage Dry' 
  },
  'injury': { 
    icon: Healing, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'Injury' 
  },
  'upper_respiratory': { 
    icon: MedicationLiquid, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'Upper Respiratory' 
  },
  'gastrointestinal_gi': { 
    icon: MedicalServices, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'Gastrointestinal GI' 
  },
  'papilloma': { 
    icon: VaccinesOutlined, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'Papilloma' 
  },

  // Behavioral Management
  'bark_collar_approved': { 
    icon: VaccinesOutlined, 
    color: '#4caf50', 
    bgColor: 'rgba(76, 175, 80, 0.1)',
    label: 'Bark Collar Approved' 
  },
  'e_collar': { 
    icon: PlayArrow, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'E-Collar' 
  },
  'reintegration': { 
    icon: NewReleases, 
    color: '#9c27b0', 
    bgColor: 'rgba(156, 39, 176, 0.1)',
    label: 'Reintegration' 
  },
  'behavior_action_plan': { 
    icon: Psychology, 
    color: '#ffeb3b', 
    bgColor: 'rgba(255, 235, 59, 0.1)',
    label: 'Behavior Action Plan' 
  },

  // Status and Alerts
  'yellow_flagged': { 
    icon: Flag, 
    color: '#ffeb3b', 
    bgColor: 'rgba(255, 235, 59, 0.1)',
    label: 'Yellow Flagged' 
  },
  'red_flagged_dnr': { 
    icon: Flag, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'Red Flagged - DNR' 
  },
  'late_to_appointments': { 
    icon: AccessTime, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'Late To Appointments' 
  },
  'no_call_no_show': { 
    icon: CallMissed, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'No Call No Show' 
  },
  'eye_of_the_storm': { 
    icon: VisibilityOff, 
    color: '#673ab7', 
    bgColor: 'rgba(103, 58, 183, 0.1)',
    label: 'Eye of the storm' 
  },

  // Special Services
  'discount': { 
    icon: MoneyOff, 
    color: '#4caf50', 
    bgColor: 'rgba(76, 175, 80, 0.1)',
    label: 'Discount' 
  },
  'one_time_no_charge_fee': { 
    icon: CardGiftcard, 
    color: '#2196f3', 
    bgColor: 'rgba(33, 150, 243, 0.1)',
    label: '1Time No Charge Fee' 
  },
  'gets_a_kong': { 
    icon: Restaurant, 
    color: '#8bc34a', 
    bgColor: 'rgba(139, 195, 74, 0.1)',
    label: 'Gets a Kong' 
  },
  'gets_a_treat': { 
    icon: CardGiftcard, 
    color: '#2196f3', 
    bgColor: 'rgba(33, 150, 243, 0.1)',
    label: 'Gets a Treat' 
  },
  'poop_eater': { 
    icon: Restaurant, 
    color: '#795548', 
    bgColor: 'rgba(121, 85, 72, 0.1)',
    label: 'Poop Eater' 
  },

  // Accommodation
  'no_bed_blanket': { 
    icon: Hotel, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'NO BED / BLANKET' 
  },
  'grooming_waitlist': { 
    icon: Schedule, 
    color: '#ff9800', 
    bgColor: 'rgba(255, 152, 0, 0.1)',
    label: 'Grooming Waitlist' 
  },
  'mobile_waitlist': { 
    icon: Business, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'Mobile Waitlist' 
  },

  // New/First Time
  'first_time_daycare': { 
    icon: NewReleases, 
    color: '#4fc3f7', 
    bgColor: 'rgba(79, 195, 247, 0.1)',
    label: 'First Time Daycare' 
  },
  'first_time_boarder': { 
    icon: NewReleases, 
    color: '#4caf50', 
    bgColor: 'rgba(76, 175, 80, 0.1)',
    label: 'First Time Boarder' 
  },
  'former_ootw': { 
    icon: Favorite, 
    color: '#4caf50', 
    bgColor: 'rgba(76, 175, 80, 0.1)',
    label: 'Former OOTW' 
  },

  // Age-based
  'under_6_months': { 
    icon: Pets, 
    color: '#e91e63', 
    bgColor: 'rgba(233, 30, 99, 0.1)',
    label: 'Under 6 Months' 
  },

  // Rewards/Membership
  'rewards_member': { 
    icon: CardGiftcard, 
    color: '#2196f3', 
    bgColor: 'rgba(33, 150, 243, 0.1)',
    label: 'Rewards Member' 
  },

  // Management Approval
  'need_mgmt_approval': { 
    icon: Phone, 
    color: '#f44336', 
    bgColor: 'rgba(244, 67, 54, 0.1)',
    label: 'Need Mgmt. approval' 
  }
};

// Type definitions
export interface PetIconData {
  icon: React.ComponentType;
  color: string;
  bgColor: string;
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
                  backgroundColor: data.bgColor,
                  color: data.color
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
              backgroundColor: 'rgba(0,0,0,0.1)',
              color: 'text.secondary',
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
          return (
            <Tooltip key={key} title={data.label} placement="top">
              <IconComponent 
                sx={{ 
                  fontSize: getIconSize().width,
                  color: data.color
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
              backgroundColor: 'rgba(0,0,0,0.1)',
              color: 'text.secondary',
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
        return (
          <Tooltip key={key} title={data.label} placement="top">
            <Chip
              icon={<IconComponent sx={{ fontSize: `${getIconSize().width}px !important` }} />}
              label={size === 'large' ? data.label : ''}
              size={getChipSize()}
              sx={{
                backgroundColor: data.bgColor,
                color: data.color,
                border: `1px solid ${data.color}`,
                '& .MuiChip-icon': {
                  color: data.color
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
              backgroundColor: 'rgba(0,0,0,0.1)',
              color: 'text.secondary',
              '& .MuiChip-label': { fontSize: '0.7rem', fontWeight: 600 }
            }}
          />
        </Tooltip>
      )}
    </Stack>
  );
};

export default PetIcons; 