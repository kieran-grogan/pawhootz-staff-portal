import axios, { type AxiosRequestHeaders } from 'axios';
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
  const matchedVersion = versionByPath.find(([pattern]) => (config.url ? pattern.test(config.url) : false))?.[1] ?? '2021-04-15';
  const token = getUserToken();

  const headers: AxiosRequestHeaders = {
    ...(config.headers ?? {}),
    Version: matchedVersion,
    'Content-Type': 'application/json'
  } as AxiosRequestHeaders;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else if (typeof window !== 'undefined') {
    console.warn('Authentication token missing. Redirecting to login.');
    if (window.location.pathname !== '/login') {
      window.setTimeout(() => {
        window.location.replace('/login');
      }, 0);
    }
  }

  config.headers = headers;

  return config;
});

export default api;
