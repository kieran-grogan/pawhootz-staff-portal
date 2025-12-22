import axios from 'axios';
import { loadEnvFiles, requireEnv } from './ghl-env.mjs';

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

const api = axios.create({
  baseURL: 'https://services.leadconnectorhq.com',
  headers: {
    Authorization: `Bearer ${token}`,
    Version: '2021-07-28',
    'Content-Type': 'application/json',
  },
});

const safeGet = async (url, params) => {
  try {
    const response = await api.get(url, { params });
    return { ok: true, data: response.data };
  } catch (err) {
    const status = err?.response?.status;
    const message = err?.response?.data?.message || err?.message || 'request failed';
    return { ok: false, status, message };
  }
};

const main = async () => {
  const [objects, vaccineAssoc, petVaccineAssoc, vaccineRecordsAssoc] = await Promise.all([
    safeGet('/objects/', { locationId }),
    safeGet('/associations/key/vaccine', { locationId }),
    safeGet('/associations/key/pet_vaccine_records', { locationId }),
    safeGet('/associations/key/vaccine_records', { locationId }),
  ]);

  const objectKeys = (() => {
    if (!objects.ok) return [];
    const raw = objects.data?.objects ?? objects.data?.data?.objects ?? objects.data ?? [];
    const list = Array.isArray(raw) ? raw : [];
    return list
      .map((obj) => (typeof obj?.key === 'string' ? obj.key : typeof obj?.objectKey === 'string' ? obj.objectKey : ''))
      .filter(Boolean);
  })();

  const summary = {
    locationId,
    objects: {
      ok: objects.ok,
      keysContainingVaccine: objectKeys.filter((k) => k.toLowerCase().includes('vaccine')),
      keysContainingPets: objectKeys.filter((k) => k.toLowerCase().includes('pets')),
    },
    associations: {
      byKey_vaccine: vaccineAssoc.ok ? vaccineAssoc.data : { ok: false, status: vaccineAssoc.status, message: vaccineAssoc.message },
      byKey_pet_vaccine_records: petVaccineAssoc.ok ? petVaccineAssoc.data : { ok: false, status: petVaccineAssoc.status, message: petVaccineAssoc.message },
      byKey_vaccine_records: vaccineRecordsAssoc.ok ? vaccineRecordsAssoc.data : { ok: false, status: vaccineRecordsAssoc.status, message: vaccineRecordsAssoc.message },
    },
  };

  console.log(JSON.stringify(summary, null, 2));
};

await main();

