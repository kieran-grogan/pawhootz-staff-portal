import React, { useEffect, useMemo, useState } from 'react';
import { Avatar, Box, Button, Card, CardContent, Chip, Divider, Menu, MenuItem, Paper, Stack, Typography, Collapse } from '@mui/material';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import DescriptionIcon from '@mui/icons-material/Description';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InfoIcon from '@mui/icons-material/Info';
import VaccinesIcon from '@mui/icons-material/Vaccines';
import ExpandMore from '@mui/icons-material/ExpandMore';
import type { Pet } from '@/services/staff-api.service';
import { getMediaFiles } from '@/services/staff-api.service';
import {
  computeGroupPlacementLabel,
  computeTrainingActive,
  formatExpectedTimeLabel,
  type SubmissionStatus
} from '@/utils/petCard';

const mediaUrlCache = new Map<string, string>();

const looksLikeUrl = (value: string): boolean => /^https?:\/\//i.test(value) || /^data:image\//i.test(value);

const resolveMediaUrl = async (fileId: string): Promise<string | null> => {
  const cached = mediaUrlCache.get(fileId);
  if (cached) {
    return cached;
  }

  try {
    const response = await getMediaFiles({ query: fileId, limit: 50 });
    const match = response.files.find((file) => file.id === fileId || file._id === fileId);
    const url = match?.url ?? null;
    if (url) {
      mediaUrlCache.set(fileId, url);
    }
    return url;
  } catch (error) {
    console.warn('Failed to resolve media url', error);
    return null;
  }
};

const InfoTile: React.FC<{ label: string; value?: string | null; right?: React.ReactNode }> = ({ label, value, right }) => (
  <Paper variant="outlined" sx={{ p: 1.75, borderRadius: 2 }}>
    <Stack direction="row" spacing={1} alignItems="flex-start" justifyContent="space-between">
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" sx={{ letterSpacing: '0.08em', fontWeight: 800, color: 'text.secondary' }}>
          {label.toUpperCase()}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: value ? 700 : 500 }} noWrap>
          {value || 'Not provided'}
        </Typography>
      </Box>
      {right}
    </Stack>
  </Paper>
);

const statusChip = (status: SubmissionStatus): { label: string; color: 'default' | 'success' | 'warning' } => {
  if (status === 'complete') {
    return { label: 'Submitted', color: 'success' };
  }
  if (status === 'missing') {
    return { label: 'Missing', color: 'warning' };
  }
  return { label: 'Unknown', color: 'default' };
};

interface SubmissionPanelProps {
  title: string;
  description: string;
  status: SubmissionStatus;
  actionLabel: string;
  url?: string;
  icon?: React.ReactNode;
}

const SubmissionPanel: React.FC<SubmissionPanelProps> = ({ title, description, status, actionLabel, url, icon }) => {
  const chip = statusChip(status);
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.paper' }}>
      <Stack spacing={1.25}>
        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
            {icon}
            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
              {title}
            </Typography>
          </Stack>
          <Chip size="small" label={chip.label} color={chip.color} variant={chip.color === 'default' ? 'outlined' : 'filled'} />
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
        <Box>
          <Button
            variant="outlined"
            size="small"
            component={url ? 'a' : 'button'}
            href={url}
            target={url ? '_blank' : undefined}
            rel={url ? 'noopener noreferrer' : undefined}
            disabled={!url}
            sx={{ fontWeight: 700, textTransform: 'none' }}
          >
            {actionLabel}
          </Button>
        </Box>
      </Stack>
    </Paper>
  );
};

export interface PetCardProps {
  pet: Pet;
  registration: { status: SubmissionStatus; url?: string };
  groomingQuestionnaire: { status: SubmissionStatus; url?: string };
  onEdit?: () => void;
  onAddNote?: () => void;
  onAddTask?: () => void;
  petOptions?: Array<Pick<Pet, 'id' | 'name' | 'profilePicture'>>;
  onSelectPet?: (petId: string) => void;
  waiversComplete?: boolean;
  onManage?: () => void;
}

const PetCard: React.FC<PetCardProps> = ({
  pet,
  registration,
  groomingQuestionnaire,
  onEdit,
  onAddNote,
  onAddTask,
  petOptions,
  onSelectPet,
  waiversComplete,
  onManage
}) => {
  const [resolvedPhotoUrl, setResolvedPhotoUrl] = useState<string | null>(null);
  const [petMenuAnchor, setPetMenuAnchor] = useState<HTMLElement | null>(null);
  const [safetyNotesExpanded, setSafetyNotesExpanded] = useState(false);

  const photoSource = pet.profilePicture;
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!photoSource) {
        setResolvedPhotoUrl(null);
        return;
      }
      if (looksLikeUrl(photoSource)) {
        setResolvedPhotoUrl(photoSource);
        return;
      }
      const resolved = await resolveMediaUrl(photoSource);
      if (!cancelled) {
        setResolvedPhotoUrl(resolved);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [photoSource]);

  const expectedTime = useMemo(() => formatExpectedTimeLabel(pet.time ?? pet.expectedGroomingTime), [pet.expectedGroomingTime, pet.time]);
  const groupPlacement = useMemo(() => computeGroupPlacementLabel(pet), [pet]);
  const trainingActive = useMemo(() => computeTrainingActive(pet), [pet]);

  const selectionEnabled = (petOptions?.length ?? 0) > 1 && Boolean(onSelectPet);

  // Safety flags computation
  const hasSafetyFlags = Boolean(
    pet.biteHistory ||
    pet.dogAggressive ||
    pet.privatePlayRequired ||
    pet.vaccineReviewStatus ||
    waiversComplete !== undefined ||
    pet.staffSafetyNotes
  );

  const getVaccineStatusColor = (status?: string): 'default' | 'success' | 'warning' | 'error' => {
    if (!status) return 'default';
    switch (status) {
      case 'Approved':
        return 'success';
      case 'Pending Review':
        return 'warning';
      case 'Rejected':
      case 'Expired':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Card sx={{ borderRadius: 3, border: (theme) => `1px solid ${theme.palette.divider}` }}>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar
              src={resolvedPhotoUrl ?? undefined}
              sx={{
                bgcolor: 'primary.main',
                color: 'common.white',
                width: 56,
                height: 56,
                fontWeight: 800
              }}
            >
              {pet.name?.trim()?.[0]?.toUpperCase() ?? 'P'}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between">
                {selectionEnabled ? (
                  <>
                    <Button
                      variant="text"
                      onClick={(event) => setPetMenuAnchor(event.currentTarget)}
                      endIcon={<ExpandMoreIcon />}
                      sx={{
                        p: 0,
                        minWidth: 0,
                        textTransform: 'none',
                        justifyContent: 'flex-start',
                        color: 'text.primary',
                        '& .MuiButton-endIcon': { ml: 0.75 }
                      }}
                    >
                      <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1.2 }} noWrap>
                        {pet.name}
                      </Typography>
                    </Button>
                    <Menu
                      anchorEl={petMenuAnchor}
                      open={Boolean(petMenuAnchor)}
                      onClose={() => setPetMenuAnchor(null)}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                    >
                      {(petOptions ?? []).map((option) => (
                        <MenuItem
                          key={option.id}
                          selected={option.id === pet.id}
                          onClick={() => {
                            setPetMenuAnchor(null);
                            onSelectPet?.(option.id);
                          }}
                        >
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.main', color: 'common.white', fontWeight: 800 }}>
                              {option.name?.trim()?.[0]?.toUpperCase() ?? 'P'}
                            </Avatar>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {option.name}
                            </Typography>
                          </Stack>
                        </MenuItem>
                      ))}
                    </Menu>
                  </>
                ) : (
                  <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1.2 }} noWrap>
                    {pet.name}
                  </Typography>
                )}
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={onEdit}
                    disabled={!onEdit}
                    sx={{ fontWeight: 800, textTransform: 'none' }}
                  >
                    Edit
                  </Button>
                  {onManage && (
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={onManage}
                      sx={{ fontWeight: 800, textTransform: 'none' }}
                    >
                      Manage
                    </Button>
                  )}
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={onAddNote}
                    disabled={!onAddNote}
                    sx={{ fontWeight: 800, textTransform: 'none' }}
                  >
                    Add Note
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={onAddTask}
                    disabled={!onAddTask}
                    sx={{ fontWeight: 800, textTransform: 'none' }}
                  >
                    Add Task
                  </Button>
                </Stack>
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 0.75 }}>
                <Chip
                  size="small"
                  label={trainingActive === null ? 'Training: Unknown' : trainingActive ? 'Training: Yes' : 'Training: No'}
                  color={trainingActive ? 'success' : trainingActive === false ? 'default' : 'warning'}
                  variant={trainingActive ? 'filled' : 'outlined'}
                />
                <Chip
                  size="small"
                  label={groupPlacement ? `Group: ${groupPlacement}` : 'Group: Unknown'}
                  variant="outlined"
                  color={groupPlacement ? 'primary' : 'default'}
                />
              </Stack>
            </Box>
          </Stack>

          <Divider />

          {/* Safety Flags Section */}
          {hasSafetyFlags && (
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: (theme) =>
                  pet.biteHistory || pet.dogAggressive
                    ? theme.palette.error.light + '15'
                    : pet.privatePlayRequired
                      ? theme.palette.warning.light + '15'
                      : theme.palette.background.paper,
                borderColor: (theme) =>
                  pet.biteHistory || pet.dogAggressive
                    ? theme.palette.error.main
                    : pet.privatePlayRequired
                      ? theme.palette.warning.main
                      : theme.palette.divider,
                borderWidth: pet.biteHistory || pet.dogAggressive || pet.privatePlayRequired ? 2 : 1
              }}
            >
              <Stack spacing={1.5}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <WarningIcon fontSize="small" color={pet.biteHistory || pet.dogAggressive ? 'error' : 'warning'} />
                  Safety & Compliance
                </Typography>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {pet.biteHistory && (
                    <Chip
                      icon={<WarningIcon />}
                      label="Bite History"
                      color="error"
                      size="small"
                      variant="filled"
                      sx={{ fontWeight: 700 }}
                    />
                  )}
                  {pet.dogAggressive && (
                    <Chip
                      icon={<WarningIcon />}
                      label="Dog Aggressive"
                      color="error"
                      size="small"
                      variant="filled"
                      sx={{ fontWeight: 700 }}
                    />
                  )}
                  {pet.privatePlayRequired && (
                    <Chip
                      icon={<InfoIcon />}
                      label="Private Play Required"
                      color="warning"
                      size="small"
                      variant="filled"
                      sx={{ fontWeight: 700 }}
                    />
                  )}
                  {pet.vaccineReviewStatus && (
                    <Chip
                      icon={<VaccinesIcon />}
                      label={`Vaccines: ${pet.vaccineReviewStatus}`}
                      color={getVaccineStatusColor(pet.vaccineReviewStatus)}
                      size="small"
                      variant={pet.vaccineReviewStatus === 'Approved' ? 'filled' : 'outlined'}
                      sx={{ fontWeight: 700 }}
                    />
                  )}
                  {waiversComplete !== undefined && (
                    <Chip
                      icon={waiversComplete ? <CheckCircleIcon /> : <WarningIcon />}
                      label={waiversComplete ? 'Waivers Complete' : 'Waivers Pending'}
                      color={waiversComplete ? 'success' : 'warning'}
                      size="small"
                      variant={waiversComplete ? 'filled' : 'outlined'}
                      sx={{ fontWeight: 700 }}
                    />
                  )}
                </Stack>

                {pet.staffSafetyNotes && (
                  <Box>
                    <Button
                      size="small"
                      onClick={() => setSafetyNotesExpanded(!safetyNotesExpanded)}
                      endIcon={<ExpandMore sx={{ transform: safetyNotesExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />}
                      sx={{ textTransform: 'none', fontWeight: 700 }}
                    >
                      Staff Safety Notes
                    </Button>
                    <Collapse in={safetyNotesExpanded}>
                      <Paper variant="outlined" sx={{ p: 1.5, mt: 1, bgcolor: (theme) => theme.palette.grey[50] }}>
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                          {pet.staffSafetyNotes}
                        </Typography>
                      </Paper>
                    </Collapse>
                  </Box>
                )}
              </Stack>
            </Paper>
          )}

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 1.5
            }}
          >
            <InfoTile label="Breed" value={pet.breed ?? null} />
            <InfoTile label="Expected Time" value={expectedTime} />
            <InfoTile label="Size" value={pet.size ?? null} />
            <InfoTile label="Group Placement" value={groupPlacement} />
            <InfoTile label="Hair Length" value={pet.hairLength ?? null} />
            <InfoTile label="Training Active" value={trainingActive === null ? null : trainingActive ? 'Yes' : 'No'} />
            <InfoTile label="Hair Thickness" value={pet.hairThickness ?? null} />
            <InfoTile
              label="Pet Photo"
              value={resolvedPhotoUrl ? 'On file' : null}
              right={<PhotoCameraIcon fontSize="small" color={resolvedPhotoUrl ? 'success' : 'disabled'} />}
            />
          </Box>

          {(pet.notes || (pet.flags?.length ?? 0) > 0) && (
            <Stack spacing={1.25}>
              {(pet.flags?.length ?? 0) > 0 && (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {(pet.flags ?? []).slice(0, 8).map((flag) => (
                    <Chip key={flag} size="small" label={flag.replace(/_/g, ' ')} variant="outlined" color="warning" />
                  ))}
                </Stack>
              )}
              {pet.notes && (
                <Paper variant="outlined" sx={{ p: 1.75, borderRadius: 2, bgcolor: (theme) => theme.palette.grey[50] }}>
                  <Typography
                    variant="caption"
                    sx={{ letterSpacing: '0.08em', fontWeight: 800, color: 'text.secondary' }}
                  >
                    SPECIAL NOTES
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
                    {pet.notes}
                  </Typography>
                </Paper>
              )}
            </Stack>
          )}

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: 1.5
            }}
          >
            <SubmissionPanel
              title="Registration"
              description="Application + waiver required."
              status={registration.status}
              actionLabel="Open Registration"
              url={registration.url}
              icon={<AssignmentTurnedInIcon fontSize="small" />}
            />
            <SubmissionPanel
              title="Grooming Questionnaire"
              description="Complete before the first grooming appointment."
              status={groomingQuestionnaire.status}
              actionLabel="Open Questionnaire"
              url={groomingQuestionnaire.url}
              icon={<DescriptionIcon fontSize="small" />}
            />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default PetCard;
