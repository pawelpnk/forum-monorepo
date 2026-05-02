import { isApiError } from '@forum/shared';

export type UiError = {
  title: string;
  message: string;
  code: string;
  details: Record<string, unknown>;
};

export function toUiError(error: unknown): UiError {
  if (isApiError(error)) {
    const code = error.error.code;

    if (code === 'not_found') {
      return {
        title: 'Not found',
        message: error.error.message,
        code,
        details: error.error.details,
      };
    }

    if (code === 'unauthorized') {
      return {
        title: 'Unauthorized',
        message: error.error.message,
        code,
        details: error.error.details,
      };
    }

    if (code === 'forbidden') {
      return {
        title: 'Forbidden',
        message: error.error.message,
        code,
        details: error.error.details,
      };
    }

    if (code === 'validation_error') {
      return {
        title: 'Validation error',
        message: error.error.message,
        code,
        details: error.error.details,
      };
    }

    return {
      title: 'Something went wrong',
      message: error.error.message,
      code,
      details: error.error.details,
    };
  }

  if (error instanceof Error) {
    return {
      title: 'Network or unexpected error',
      message: import.meta.env.DEV ? error.message : 'Please try again.',
      code: '500',
      details: {},
    };
  }

  return {
    title: 'Unknown error',
    message: 'Please try again.',
    code: '500',
    details: {},
  };
}

