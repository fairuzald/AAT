// Notification SDK Client

import {
  createClient,
  type Config,
  type ClientOptions as DefaultClientOptions,
} from '@hey-api/client-axios';
import Cookies from 'js-cookie';

import { AUTH_TOKEN_KEY } from '@/lib/constants';
import type { ClientOptions } from './types.gen';

export type CreateClientConfig<T extends DefaultClientOptions = ClientOptions> =
  (
    override?: Config<DefaultClientOptions & T>
  ) => Config<Required<DefaultClientOptions> & T>;

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:8000';

export const client = createClient();

client.setConfig({
  baseURL: API_BASE_URL,
});

// Request Interceptor: Add Bearer Token from cookies
client.instance.interceptors.request.use(config => {
  const token = Cookies.get(AUTH_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (config.url) {
    let url = config.url;
    const pathParamMatches = url.match(/:([a-zA-Z]+)/g);

    if (pathParamMatches) {
      const pathSource = (config as any).path || config.params || {};

      pathParamMatches.forEach(match => {
        const paramName = match.substring(1);
        if (pathSource[paramName] !== undefined) {
          url = url.replace(match, String(pathSource[paramName]));
          if (config.params && config.params[paramName] !== undefined) {
            delete config.params[paramName];
          }
        }
      });

      config.url = url;
    }
  }

  return config;
});

export { client as notificationClient };
