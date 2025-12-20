import axios, { type AxiosRequestHeaders } from 'axios';
import { getUserToken, isDevBypassOAuthEnabled } from './oauth.service';

type ApiVersion = '2021-04-15' | '2021-07-28';

const api = axios.create({
  baseURL: 'https://services.leadconnectorhq.com',
  headers: {
    'Content-Type': 'application/json'
  }
});

const versionByPath: Array<[RegExp, ApiVersion]> = [
  [/^\/associations\//, '2021-07-28'],
  [/^\/objects\//, '2021-07-28'],
  [/^\/locations\/[^/]+\/tasks\//, '2021-07-28'],
  [/^\/contacts\//, '2021-07-28'], // POST /contacts/ requires 2021-07-28
  [/^\/medias\//, '2021-07-28']
];

api.interceptors.request.use((config) => {
  const matchedVersion = versionByPath.find(([pattern]) => (config.url ? pattern.test(config.url) : false))?.[1] ?? '2021-04-15';
  const token = getUserToken();

  // Check if this is a FormData request (multipart/form-data)
  const isFormData = config.data instanceof FormData;
  
  const headers: AxiosRequestHeaders = {
    ...(config.headers ?? {}),
    Version: matchedVersion
  } as AxiosRequestHeaders;

  // Only set Content-Type if not FormData (browser sets it with boundary for FormData)
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  } else {
    // Remove Content-Type header to let browser set it with boundary
    delete headers['Content-Type'];
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else if (typeof window !== 'undefined') {
    if (!isDevBypassOAuthEnabled()) {
      console.warn('Authentication token missing. Redirecting to login.');
      if (window.location.pathname !== '/login') {
        window.setTimeout(() => {
          window.location.replace('/login');
        }, 0);
      }
    }
  }

  config.headers = headers;

  return config;
});

export default api;
