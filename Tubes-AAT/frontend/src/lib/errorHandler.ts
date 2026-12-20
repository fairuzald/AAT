import { ErrorResponse } from './httpClient';

export function formatErrorMessage(error: any): string {
  // If it's our ErrorResponse format
  if (error && typeof error === 'object') {
    // If it has validation errors array
    if (error.errors && Array.isArray(error.errors) && error.errors.length > 0) {
      return error.errors
        .map((err: { field: string; message: string }) => `${err.field}: ${err.message}`)
        .join(', ');
    }

    // If it has a message
    if (error.message) {
      return error.message;
    }
  }

  // Fallback
  return 'An unexpected error occurred';
}
