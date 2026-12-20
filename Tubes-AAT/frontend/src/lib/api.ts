import { toast } from 'sonner';
import type { ErrorResponse, FieldError } from '../../sdk/auth/types.gen';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

interface SafeApiCallOptions {
  successMessage?: string;
  errorMessage?: string;
  onSuccess?: () => void;
  onError?: (error: ErrorResponse | Error) => void;
  silent?: boolean;
}

function formatFieldErrors(errors: FieldError[]): string {
  return errors.map(e => `${e.field}: ${e.message}`).join(', ');
}

function extractErrorMessage(error: unknown, fallback: string): string {
  if (!error) return fallback;

  if (typeof error === 'object' && 'message' in error) {
    const errObj = error as ErrorResponse;
    if (errObj.errors?.length) {
      return formatFieldErrors(errObj.errors);
    }
    return errObj.message || fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

function isWrappedResponse<T>(data: unknown): data is ApiResponse<T> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'success' in data &&
    typeof (data as ApiResponse<T>).success === 'boolean'
  );
}

/**
 * Safe API call wrapper that handles errors and shows toast notifications.
 * Returns the FULL API response including data and meta for pagination.
 */
export async function safeApiCall<TData = any>(
  apiCall: Promise<any>,
  options: SafeApiCallOptions = {}
): Promise<TData | null> {
  const {
    successMessage,
    errorMessage = 'An unexpected error occurred',
    onSuccess,
    onError,
    silent = false,
  } = options;

  try {
    const response = await apiCall;

    // Handle SDK error response
    if (response.error) {
      const msg = extractErrorMessage(response.error, errorMessage);
      if (!silent) {
        toast.error(msg, { duration: 5000, closeButton: true });
      }
      onError?.(response.error as ErrorResponse);
      return null;
    }

    // Handle wrapped API response {success, message, data, meta}
    if (response.data !== undefined && isWrappedResponse(response.data)) {
      const wrapped = response.data as ApiResponse<unknown>;

      if (!wrapped.success) {
        const msg = wrapped.message || errorMessage;
        if (!silent) {
          toast.error(msg, { duration: 5000, closeButton: true });
        }
        onError?.(new Error(msg));
        return null;
      }

      if (!silent && successMessage) {
        toast.success(successMessage);
      }

      // Return the FULL response (including data and meta)
      onSuccess?.();
      return response.data as TData;
    }

    // Return raw data if not wrapped
    if (response.data !== undefined) {
      if (!silent && successMessage) {
        toast.success(successMessage);
      }
      onSuccess?.();
      return response.data as TData;
    }

    if (!silent) {
      toast.error(errorMessage, { duration: 5000, closeButton: true });
    }
    return null;
  } catch (error) {
    const msg = extractErrorMessage(error, errorMessage);
    if (!silent) {
      toast.error(msg, { duration: 5000, closeButton: true });
    }
    onError?.(error instanceof Error ? error : new Error(msg));
    return null;
  }
}
