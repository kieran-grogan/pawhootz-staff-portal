import axios from 'axios';
import { getUserToken } from './oauth.service';

type ApiVersion = '2021-04-15' | '2021-07-28';

const api = axios.create({
  baseURL: 'https://services.leadconnectorhq.com',
  headers: {
    'Content-Type': 'application/json'
  }
});

const versionByPath: Array<[RegExp, ApiVersion]> = [
  [/^\/associations\//, '2021-07-28'],
  [/^\/locations\/[^/]+\/tasks\//, '2021-07-28']
];

api.interceptors.request.use((config) => {
  const token = getUserToken();
  if (!token) {
    throw new Error('Authentication token missing. Please login again.');
  }

  const matchedVersion = versionByPath.find(([pattern]) => config.url ? pattern.test(config.url) : false)?.[1] ?? '2021-04-15';

  config.headers = {
    ...(config.headers ?? {}),
    Authorization: `Bearer ${token}`,
    Version: matchedVersion,
    'Content-Type': 'application/json'
  };

  return config;
});

export default api;
