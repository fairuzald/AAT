import Cookies from 'js-cookie';
import { AUTH_TOKEN_KEY } from './constants';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

// Zod error format from backend
interface ZodIssue {
  code: string;
  message: string;
  path: (string | number)[];
  [key: string]: any;
}

interface ZodErrorResponse {
  success: false;
  error?: {
    issues?: ZodIssue[];
    name?: string;
  };
  message?: string;
}

class HttpClient {
  private baseURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
  }

  private transformZodError(zodError: ZodErrorResponse): ErrorResponse {
    // If it has Zod issues, transform them to our format
    if (zodError.error?.issues && Array.isArray(zodError.error.issues)) {
      return {
        success: false,
        message: 'Validation failed',
        errors: zodError.error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      };
    }

    // Otherwise return as-is
    return {
      success: false,
      message: zodError.message || 'An error occurred',
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = Cookies.get(AUTH_TOKEN_KEY);

    const headers = new Headers(options.headers);

    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);

    if (!response.ok) {
      let errorData: any;

      try {
        errorData = await response.json();
      } catch {
        errorData = {
          success: false,
          message: response.statusText || 'An error occurred',
        };
      }

      // Check if it's a Zod error and transform it
      if (errorData.error?.issues || errorData.error?.name === 'ZodError') {
        throw this.transformZodError(errorData as ZodErrorResponse);
      }

      // Otherwise throw as-is
      throw errorData as ErrorResponse;
    }

    return response.json();
  }

  async get<T>(endpoint: string, params?: Record<string, string>) {
    const queryString = params
      ? `?${new URLSearchParams(params).toString()}`
      : '';
    return this.request<T>(`${endpoint}${queryString}`, {
      method: 'GET',
    });
  }

  async post<T>(endpoint: string, data?: unknown) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: unknown) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(endpoint: string, data?: unknown) {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string) {
    return this.request<T>(endpoint, {
      method: 'DELETE',
    });
  }
}

export const httpClient = new HttpClient();
