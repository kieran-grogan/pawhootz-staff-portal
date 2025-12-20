export type VetInfo = {
  businessName?: string;
  phone?: string;
  email?: string;
  address?: string;
};

export type SubmissionStatus = 'complete' | 'missing' | 'unknown';

const isNonEmptyString = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object';

const normalizeContact = (contactResponse: unknown): Record<string, unknown> | null => {
  if (!isRecord(contactResponse)) {
    return null;
  }

  const maybeWrapped = contactResponse as { contact?: unknown };
  if (maybeWrapped.contact && isRecord(maybeWrapped.contact)) {
    return maybeWrapped.contact;
  }

  return contactResponse;
};

export const extractContactTags = (contactResponse: unknown): string[] => {
  const contact = normalizeContact(contactResponse);
  const tags = contact?.tags;
  return Array.isArray(tags) ? tags.filter((tag): tag is string => typeof tag === 'string') : [];
};

export const extractCustomFieldValue = (contactResponse: unknown, fieldId: string | undefined): unknown => {
  if (!fieldId) {
    return undefined;
  }

  const contact = normalizeContact(contactResponse);
  const customFields = contact?.customFields;

  if (!Array.isArray(customFields)) {
    return undefined;
  }

  const match = customFields.find((field) => {
    if (!isRecord(field)) {
      return false;
    }
    return field.id === fieldId || field.fieldId === fieldId;
  });

  if (!isRecord(match)) {
    return undefined;
  }

  return (match as { value?: unknown }).value;
};

const parseVetInfoString = (value: string): VetInfo | null => {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (isRecord(parsed)) {
        return {
          businessName: isNonEmptyString(parsed.businessName) ? parsed.businessName : undefined,
          phone: isNonEmptyString(parsed.phone) ? parsed.phone : undefined,
          email: isNonEmptyString(parsed.email) ? parsed.email : undefined,
          address: isNonEmptyString(parsed.address) ? parsed.address : undefined
        };
      }
    } catch {
      // fall through to heuristic parsing
    }
  }

  const businessName = trimmed.match(/(?:business\s*name|clinic|vet)\s*:\s*(.+)/i)?.[1]?.trim();
  const phone = trimmed.match(/(?:phone|phone\s*number)\s*:\s*(.+)/i)?.[1]?.trim();
  const email = trimmed.match(/(?:email)\s*:\s*(.+)/i)?.[1]?.trim();
  const address = trimmed.match(/(?:address)\s*:\s*(.+)/i)?.[1]?.trim();

  const result: VetInfo = {
    businessName: businessName || undefined,
    phone: phone || undefined,
    email: email || undefined,
    address: address || undefined
  };

  return Object.values(result).some(Boolean) ? result : { businessName: trimmed };
};

export const extractVetInfo = (contactResponse: unknown, vetInfoFieldId?: string): VetInfo | null => {
  const fromField = extractCustomFieldValue(contactResponse, vetInfoFieldId);

  if (isNonEmptyString(fromField)) {
    return parseVetInfoString(fromField);
  }

  if (isRecord(fromField)) {
    const businessName =
      isNonEmptyString(fromField.businessName) ? fromField.businessName
      : isNonEmptyString(fromField.name) ? fromField.name
      : isNonEmptyString(fromField.clinic) ? fromField.clinic
      : undefined;

    const vetInfo: VetInfo = {
      businessName,
      phone: isNonEmptyString(fromField.phone) ? fromField.phone : undefined,
      email: isNonEmptyString(fromField.email) ? fromField.email : undefined,
      address: isNonEmptyString(fromField.address) ? fromField.address : undefined
    };

    return Object.values(vetInfo).some(Boolean) ? vetInfo : null;
  }

  return null;
};

export const formatExpectedTimeLabel = (value: unknown): string | null => {
  if (!isNonEmptyString(value)) {
    return null;
  }

  const trimmed = value.trim();
  if (['1', '2', '3'].includes(trimmed)) {
    return `${trimmed} Hour${trimmed === '1' ? '' : 's'}`;
  }

  const normalized = trimmed.toLowerCase();
  if (normalized.includes('hour')) {
    return trimmed;
  }

  return trimmed;
};

const isTruthyYes = (value: unknown): boolean => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    return ['yes', 'true', '1'].includes(value.trim().toLowerCase());
  }
  if (typeof value === 'number') {
    return value > 0;
  }
  return false;
};

export const computeTrainingActive = (pet: { trainingActive?: boolean; trainingSessionBalance?: string; rawProperties?: Record<string, unknown> }): boolean | null => {
  if (typeof pet.trainingActive === 'boolean') {
    return pet.trainingActive;
  }

  const balance = pet.trainingSessionBalance;
  if (isNonEmptyString(balance)) {
    const numeric = Number(balance);
    if (Number.isFinite(numeric)) {
      return numeric > 0;
    }
  }

  const iconValue = pet.rawProperties?.icon_training_client;
  if (iconValue !== undefined) {
    return isTruthyYes(iconValue);
  }

  return null;
};

export const computeGroupPlacementLabel = (pet: {
  mostRecentYardAssignment?: string;
  mostRecentRunAssignment?: string;
  rawProperties?: Record<string, unknown>;
}): string | null => {
  const yard = isNonEmptyString(pet.mostRecentYardAssignment) ? pet.mostRecentYardAssignment.trim() : '';
  const run = isNonEmptyString(pet.mostRecentRunAssignment) ? pet.mostRecentRunAssignment.trim() : '';

  if (yard && run) {
    return `Yard: ${yard} • Run: ${run}`;
  }
  if (yard) {
    return yard;
  }
  if (run) {
    return run;
  }

  const props = pet.rawProperties ?? {};
  if (isTruthyYes(props.icon_small_dog_play_group)) {
    return 'Small Dog Play Group';
  }
  if (isTruthyYes(props.icon_large_dog_playgroup)) {
    return 'Large Dog Play Group';
  }

  return null;
};

export const computeSubmissionStatus = (
  contactResponse: unknown,
  options: { completeTag?: string; statusFieldId?: string }
): SubmissionStatus => {
  const tags = extractContactTags(contactResponse);
  if (options.completeTag && tags.includes(options.completeTag)) {
    return 'complete';
  }

  const statusValue = extractCustomFieldValue(contactResponse, options.statusFieldId);
  if (statusValue === undefined) {
    return 'unknown';
  }

  if (typeof statusValue === 'boolean') {
    return statusValue ? 'complete' : 'missing';
  }

  if (isNonEmptyString(statusValue)) {
    const normalized = statusValue.trim().toLowerCase();
    if (['complete', 'completed', 'submitted', 'yes', 'true', 'approved'].includes(normalized)) {
      return 'complete';
    }
    if (['missing', 'no', 'false', 'incomplete', 'not submitted'].includes(normalized)) {
      return 'missing';
    }
  }

  return 'unknown';
};

