import axios from 'axios';
import { ApiError } from './errors';

/**
 * All app requests use the configured REST backend. Missing configuration is an error,
 * not a reason to silently serve demo data.
 */
export interface RequestConfig { params?: object }

export interface HttpAdapter {
  get<T>(url: string, config?: RequestConfig): Promise<T>;
  post<T>(url: string, body?: unknown): Promise<T>;
}

function createAxiosAdapter(baseURL: string): HttpAdapter {
  const client = axios.create({ baseURL, timeout: 15000 });

  // Normalise failures into ApiError so the UI never imports axios types.
  const toApiError = (e: unknown): never => {
    if (axios.isAxiosError(e)) {
      throw new ApiError(e.response?.data?.message ?? e.message, e.response?.status ?? 0);
    }
    throw new ApiError('Something went wrong', 0);
  };

  return {
    get: <T>(url: string, config?: RequestConfig) =>
      client.get<T>(url, { params: config?.params }).then((r) => r.data).catch(toApiError),
    post: <T>(url: string, body?: unknown) =>
      client.post<T>(url, body).then((r) => r.data).catch(toApiError),
  };
}

const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

// EXPO_PUBLIC_* vars are inlined at build time. Never put secrets in them — they ship inside the app bundle.
if (!baseUrl) {
  throw new Error('EXPO_PUBLIC_API_URL is required. Set it in the project root .env file and restart Expo.');
}

export const API_BASE_URL = baseUrl.replace(/\/+$/, '');
export const http: HttpAdapter = createAxiosAdapter(API_BASE_URL);

export function resolveApiImage(path: string): string {
  if (!path.startsWith('/images/')) return path;
  return `${API_BASE_URL.replace(/\/api\/?$/, '')}${path}`;
}
