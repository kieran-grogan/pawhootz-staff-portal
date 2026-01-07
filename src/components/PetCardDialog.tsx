import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Typography
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { Pet } from '@/services/staff-api.service';
import { getContact, getPetRecord, getPetRecordById, type PetRecordData } from '@/services/staff-api.service';
import config from '@/config';
import PetCard from '@/components/PetCard';
import VetInfoCard from '@/components/VetInfoCard';
import AddNoteModal from '@/components/AddNoteModal';
import TaskDrawer from '@/components/TaskDrawer';
import PetRecordModal from '@/components/PetRecordModal';
import PetManagementModal from '@/components/PetManagementModal';
import {
  computeSubmissionStatus,
  extractVetInfo,
  type SubmissionStatus,
  type VetInfo
} from '@/utils/petCard';

const getDefaultPetId = (appointment: PetCardDialogAppointment | null): string | null => {
  if (!appointment || appointment.pets.length === 0) {
    return null;
  }

  if (appointment.pets.length === 1) {
    return appointment.pets[0].id;
  }

  const title = (appointment.title ?? '').toLowerCase();
  if (title) {
    const match = appointment.pets.find((pet) => {
      const name = pet.name?.toLowerCase?.() ?? '';
      if (!name) {
        return false;
      }
      return title.includes(name);
    });
    if (match) {
      return match.id;
    }
  }

  return appointment.pets[0].id;
};

const interpolateUrl = (template: string, params: Record<string, string | undefined>): string => {
  return Object.entries(params).reduce((current, [key, value]) => {
    if (!value) {
      return current;
    }
    return current.replaceAll(`{${key}}`, encodeURIComponent(value));
  }, template);
};

interface PetCardDialogAppointment {
  contactId?: string;
  contactName: string;
  title?: string;
  pets: Pet[];
}

interface PetCardDialogProps {
  open: boolean;
  onClose: () => void;
  appointment: PetCardDialogAppointment | null;
}

const buildPetInitialData = (pet: Pet, properties: Record<string, unknown> | null): PetRecordData => {
  const props = properties ?? {};
  const petName = (props.pet as string | undefined) ?? (props.name as string | undefined) ?? pet.name;
  const profilePicture =
    (props.profilePicture as string | undefined) ??
    (props.profile_picture as string | undefined) ??
    pet.profilePicture;

  return {
    ...(props as PetRecordData),
    name: petName,
    pet: petName,
    profilePicture
  };
};

const PetCardDialog: React.FC<PetCardDialogProps> = ({ open, onClose, appointment }) => {
  const [loadingContact, setLoadingContact] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactResponse, setContactResponse] = useState<unknown>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [taskDrawerOpen, setTaskDrawerOpen] = useState(false);
  const [addNoteModal, setAddNoteModal] = useState<{ petName: string } | null>(null);
  const [editPetModal, setEditPetModal] = useState<{ petId: string; initialData?: PetRecordData } | null>(null);
  const [managePetModal, setManagePetModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!open || !appointment?.contactId) {
        setContactResponse(null);
        setContactError(null);
        setLoadingContact(false);
        return;
      }

      setLoadingContact(true);
      setContactError(null);
      try {
        const response = await getContact(appointment.contactId);
        if (!cancelled) {
          setContactResponse(response);
        }
      } catch (err: any) {
        console.error('Failed to load contact for pet card', err);
        if (!cancelled) {
          setContactError(err?.message || 'Failed to load contact details.');
          setContactResponse(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingContact(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [appointment?.contactId, open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    setPets(appointment?.pets ?? []);
    setSelectedPetId((current) => {
      const currentStillExists = current && (appointment?.pets ?? []).some((pet) => pet.id === current);
      if (currentStillExists) {
        return current;
      }
      return getDefaultPetId(appointment);
    });
  }, [appointment, open]);

  const petCardConfig = (config.petCard ?? {}) as {
    registrationUrl?: string;
    groomingQuestionnaireUrl?: string;
    registrationCompleteTag?: string;
    registrationStatusFieldId?: string;
    groomingQuestionnaireCompleteTag?: string;
    groomingQuestionnaireStatusFieldId?: string;
  };

  const vetInfo: VetInfo | null = useMemo(() => extractVetInfo(contactResponse, config.fields?.vetInfo), [contactResponse]);

  const waiversComplete: boolean | undefined = useMemo(() => {
    if (!contactResponse) return undefined;
    const contact = typeof contactResponse === 'object' && contactResponse !== null && 'contact' in contactResponse
      ? (contactResponse as { contact?: unknown }).contact
      : contactResponse;
    if (typeof contact !== 'object' || contact === null) return undefined;
    const customFields = (contact as { customFields?: Array<{ id?: string; value?: unknown }> }).customFields;
    if (!Array.isArray(customFields)) return undefined;
    // Look for PP - Waivers Complete field (will need actual field ID from config)
    const waiversField = customFields.find(field => {
      // This will need to be updated with actual field ID from config
      return field.id === config.fields?.waiversComplete;
    });
    if (waiversField?.value === undefined) return undefined;
    if (typeof waiversField.value === 'boolean') return waiversField.value;
    if (typeof waiversField.value === 'string') {
      return ['yes', 'true', '1', 'complete', 'completed'].includes(waiversField.value.toLowerCase());
    }
    return undefined;
  }, [contactResponse]);

  const registrationStatus: SubmissionStatus = useMemo(
    () =>
      computeSubmissionStatus(contactResponse, {
        completeTag: petCardConfig.registrationCompleteTag,
        statusFieldId: petCardConfig.registrationStatusFieldId
      }),
    [contactResponse, petCardConfig.registrationCompleteTag, petCardConfig.registrationStatusFieldId]
  );

  const questionnaireStatus: SubmissionStatus = useMemo(
    () =>
      computeSubmissionStatus(contactResponse, {
        completeTag: petCardConfig.groomingQuestionnaireCompleteTag,
        statusFieldId: petCardConfig.groomingQuestionnaireStatusFieldId
      }),
    [contactResponse, petCardConfig.groomingQuestionnaireCompleteTag, petCardConfig.groomingQuestionnaireStatusFieldId]
  );

  const registrationUrlTemplate = petCardConfig.registrationUrl?.trim() || '';
  const questionnaireUrlTemplate = petCardConfig.groomingQuestionnaireUrl?.trim() || '';

  const selectedPet = useMemo(() => pets.find((pet) => pet.id === selectedPetId) ?? null, [pets, selectedPetId]);

  const handleEditPet = async () => {
    if (!selectedPet) {
      return;
    }

    try {
      const response = await getPetRecordById(selectedPet.id);
      const properties = (response.record?.properties ?? {}) as Record<string, unknown>;
      setEditPetModal({ petId: selectedPet.id, initialData: buildPetInitialData(selectedPet, properties) });
    } catch (error) {
      console.warn('Failed to load latest pet record for edit; using cached values', error);
      setEditPetModal({ petId: selectedPet.id, initialData: buildPetInitialData(selectedPet, selectedPet.rawProperties ?? null) });
    }
  };

  const handlePetSaved = async () => {
    if (!editPetModal?.petId) {
      return;
    }

    try {
      const refreshed = await getPetRecord(editPetModal.petId);
      setPets((current) => current.map((pet) => (pet.id === refreshed.id ? refreshed : pet)));
    } catch (error) {
      console.warn('Failed to refresh pet after save', error);
    }
  };

  const handlePetManaged = async () => {
    if (!selectedPet) {
      return;
    }

    try {
      const refreshed = await getPetRecord(selectedPet.id);
      setPets((current) => current.map((pet) => (pet.id === refreshed.id ? refreshed : pet)));
    } catch (error) {
      console.warn('Failed to refresh pet after management update', error);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg" aria-labelledby="pet-card-dialog-title">
      <DialogTitle id="pet-card-dialog-title" sx={{ pb: 1 }}>
        <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              Pet Card
            </Typography>
            {appointment && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {appointment.contactName}
                {appointment.title ? ` • ${appointment.title}` : ''}
              </Typography>
            )}
          </Box>
          <IconButton onClick={onClose} aria-label="Close pet card dialog">
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ pt: 2, pb: 3 }}>
        <Stack spacing={2.5}>
          {contactError && <Alert severity="warning">{contactError}</Alert>}

          <VetInfoCard vetInfo={vetInfo} loading={loadingContact} />

          {selectedPet && <Divider />}

          {!appointment || pets.length === 0 ? (
            <Alert severity="info">No pets linked to this appointment.</Alert>
          ) : (
            selectedPet && (
              <PetCard
                pet={selectedPet}
                registration={{
                  status: registrationStatus,
                  url: registrationUrlTemplate
                    ? interpolateUrl(registrationUrlTemplate, { contactId: appointment?.contactId, petId: selectedPet.id })
                  : undefined
                }}
                groomingQuestionnaire={{
                  status: questionnaireStatus,
                  url: questionnaireUrlTemplate
                    ? interpolateUrl(questionnaireUrlTemplate, { contactId: appointment?.contactId, petId: selectedPet.id })
                    : undefined
                }}
                onEdit={handleEditPet}
                onManage={() => setManagePetModal(true)}
                onAddNote={appointment?.contactId ? () => setAddNoteModal({ petName: selectedPet.name }) : undefined}
                onAddTask={appointment?.contactId ? () => setTaskDrawerOpen(true) : undefined}
                petOptions={pets}
                onSelectPet={setSelectedPetId}
                waiversComplete={waiversComplete}
              />
            )
          )}
        </Stack>
      </DialogContent>

      <AddNoteModal
        open={Boolean(addNoteModal)}
        onClose={() => setAddNoteModal(null)}
        contactId={appointment?.contactId}
        contactName={appointment?.contactName}
        initialText={addNoteModal ? `Pet: ${addNoteModal.petName}\n` : undefined}
      />

      <TaskDrawer
        open={taskDrawerOpen}
        contactId={appointment?.contactId}
        contactName={appointment?.contactName}
        onClose={() => setTaskDrawerOpen(false)}
      />

      {editPetModal && (
        <PetRecordModal
          open={Boolean(editPetModal)}
          onClose={() => setEditPetModal(null)}
          petRecordId={editPetModal.petId}
          initialData={editPetModal.initialData}
          onPetSaved={async () => {
            await handlePetSaved();
            setEditPetModal(null);
          }}
        />
      )}

      {selectedPet && (
        <PetManagementModal
          open={managePetModal}
          onClose={() => setManagePetModal(false)}
          pet={selectedPet}
          onPetUpdated={async () => {
            await handlePetManaged();
            setManagePetModal(false);
          }}
        />
      )}
    </Dialog>
  );
};

export default PetCardDialog;
