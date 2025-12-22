import axios from 'axios';
import { loadEnvFiles, requireEnv } from './ghl-env.mjs';

loadEnvFiles();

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

const locationId = requireEnv(
  ['GHL_LOCATION_ID', 'REACT_APP_GHL_LOCATION_ID', 'VITE_DEV_GHL_LOCATION_ID', 'VITE_DEV_GHL_LOCATIONID'],
  'GHL location id'
);

const argv = process.argv.slice(2);
const getArg = (flag) => {
  const idx = argv.indexOf(flag);
  if (idx === -1) return '';
  return argv[idx + 1] || '';
};

const petId = getArg('--pet');
const vaccineId = getArg('--vaccine');
const relationId = getArg('--relation');

if (!petId && !vaccineId && !relationId) {
  console.error('Usage: node scripts/ghl-cleanup-records.mjs --pet <id> --vaccine <id> [--relation <id>]');
  process.exit(1);
}

const api = axios.create({
  baseURL: 'https://services.leadconnectorhq.com',
  headers: {
    Authorization: `Bearer ${token}`,
    Version: '2021-07-28',
    'Content-Type': 'application/json',
  },
});

const del = async (label, url, options = {}) => {
  try {
    await api.delete(url, options);
    return { label, ok: true };
  } catch (err) {
    return {
      label,
      ok: false,
      status: err?.response?.status,
      message: err?.response?.data?.message || err?.message || 'delete failed',
    };
  }
};

const results = [];

if (relationId) {
  results.push(await del('relation', `/associations/relations/${relationId}`, { params: { locationId } }));
}
if (vaccineId) {
  results.push(await del('vaccine', `/objects/custom_objects.vaccine_records/records/${vaccineId}`));
}
if (petId) {
  results.push(await del('pet', `/objects/custom_objects.pets/records/${petId}`));
}

console.log(JSON.stringify({ locationId, results }, null, 2));

