import axios from 'axios';
import { loadEnvFiles, getFirstEnv, requireEnv } from './ghl-env.mjs';

loadEnvFiles();

const locationId = requireEnv(
  ['GHL_LOCATION_ID', 'REACT_APP_GHL_LOCATION_ID', 'VITE_DEV_GHL_LOCATION_ID', 'VITE_DEV_GHL_LOCATIONID'],
  'GHL location id'
);
const token = requireEnv(
  [
    'GHL_API_TOKEN',
    'REACT_APP_GHL_API_TOKEN',
    'VITE_DEV_GHL_ACCESS_TOKEN',
    'VITE_GHL_API_TOKEN',
    'VITE_GHL_ACCESS_TOKEN',
  ],
  'GHL API token'
);

const explicitAssociationId = getFirstEnv([
  'VITE_GHL_PET_VACCINE_ASSOCIATION_ID',
  'GHL_PET_VACCINE_ASSOCIATION_ID',
  'PET_VACCINE_ASSOCIATION_ID',
]);

const api = axios.create({
  baseURL: 'https://services.leadconnectorhq.com',
  headers: {
    Authorization: `Bearer ${token}`,
    Version: '2021-07-28',
    'Content-Type': 'application/json',
  },
});

const safeDelete = async (url, options = {}) => {
  try {
    await api.delete(url, options);
    return { ok: true };
  } catch (err) {
    const status = err?.response?.status;
    const message = err?.response?.data?.message || err?.message || 'delete failed';
    return { ok: false, status, message };
  }
};

const main = async () => {
  let createdPetId = '';
  let createdVaccineId = '';
  let createdRelationId = '';

  // Prefer explicit association ID, otherwise default to association key "vaccine" for this location.
  let associationId = explicitAssociationId;
  if (!associationId) {
    const assocByKey = await api.get('/associations/key/vaccine', { params: { locationId } });
    associationId = assocByKey.data?.association?.id ?? assocByKey.data?.id ?? '';
  }
  if (!associationId) {
    throw new Error('Unable to resolve pet↔vaccine associationId (set VITE_GHL_PET_VACCINE_ASSOCIATION_ID).');
  }

  const runId = new Date().toISOString().replace(/[:.]/g, '-');
  const petName = `SMOKE TEST PET ${runId}`;

  try {
    // 1) Create a Pet record (minimal required field is `pet`)
    const petRes = await api.post('/objects/custom_objects.pets/records', {
      locationId,
      properties: { pet: petName },
    });
    createdPetId = petRes.data?.record?.id ?? petRes.data?.id ?? '';
    if (!createdPetId) throw new Error('Failed to read created pet id from response.');

    // 2) Create a Vaccine record
    const vaccineRes = await api.post('/objects/custom_objects.vaccine_records/records', {
      locationId,
      properties: {
        type: 'Rabies',
        status: 'Pending',
        vaccine_date: '2025-01-01',
      },
    });
    createdVaccineId = vaccineRes.data?.record?.id ?? vaccineRes.data?.id ?? '';
    if (!createdVaccineId) throw new Error('Failed to read created vaccine id from response.');

    // 3) Associate Pet -> Vaccine
    const relationRes = await api.post('/associations/relations', {
      locationId,
      associationId,
      firstRecordId: createdPetId,
      secondRecordId: createdVaccineId,
    });
    createdRelationId = relationRes.data?.relation?.id ?? relationRes.data?.id ?? '';

    // 4) Verify association exists
    const relationsRes = await api.get(`/associations/relations/${createdPetId}`, {
      params: { locationId, associationIds: associationId },
    });
    const relations = Array.isArray(relationsRes.data?.relations)
      ? relationsRes.data.relations
      : Array.isArray(relationsRes.data)
        ? relationsRes.data
        : [];
    const found = relations.some((rel) => rel?.secondRecordId === createdVaccineId);

    // 5) Verify record fetch works
    const recordRes = await api.get(`/objects/custom_objects.vaccine_records/records/${createdVaccineId}`, {
      params: { locationId },
    });
    const record = recordRes.data?.record ?? recordRes.data ?? {};
    const properties = record?.properties ?? {};

    const result = {
      locationId,
      vaccineObjectKeyUsed: 'custom_objects.vaccine_records',
      associationId,
      created: {
        petId: createdPetId,
        vaccineId: createdVaccineId,
        relationId: createdRelationId || undefined,
      },
      verified: {
        relationFoundOnPet: found,
        fetchedStatus: properties?.status ?? properties?.['custom_objects.vaccine_records.status'] ?? null,
      },
      cleanup: {
        relation: null,
        vaccine: null,
        pet: null,
      },
    };

    // Cleanup (best-effort)
    if (createdRelationId) {
      result.cleanup.relation = await safeDelete(`/associations/relations/${createdRelationId}`, { params: { locationId } });
    }

    // Note: these DELETE endpoints reject `locationId` as a query param in some tenants.
    result.cleanup.vaccine = await safeDelete(`/objects/custom_objects.vaccine_records/records/${createdVaccineId}`);
    result.cleanup.pet = await safeDelete(`/objects/custom_objects.pets/records/${createdPetId}`);

    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    // Cleanup (best-effort) even on failure.
    if (createdRelationId) {
      await safeDelete(`/associations/relations/${createdRelationId}`, { params: { locationId } });
    }
    if (createdVaccineId) {
      await safeDelete(`/objects/custom_objects.vaccine_records/records/${createdVaccineId}`);
    }
    if (createdPetId) {
      await safeDelete(`/objects/custom_objects.pets/records/${createdPetId}`);
    }
    throw err;
  }
};

await main();
