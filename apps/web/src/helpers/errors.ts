import { isApiError } from '@forum/shared';

export type UiError = {
  title: string;
  message: string;
  code: string;
  details: Record<string, unknown>;
};

function isUiError(value: unknown): value is UiError {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  return (
    'title' in value &&
    typeof value.title === 'string' &&
    'message' in value &&
    typeof value.message === 'string' &&
    'code' in value &&
    typeof value.code === 'string' &&
    'details' in value &&
    typeof value.details === 'object' &&
    value.details !== null &&
    !Array.isArray(value.details)
  );
}

export function toUiError(error: unknown): UiError {
  if (isUiError(error)) {
    return error;
  }

  if (isApiError(error)) {
    const apiError = error.error;
    const code = apiError.code;

    if (code === 'forbidden') {
      return {
        title: 'Forbidden',
        message: error.error.message,
        code,
        details: error.error.details,
      };
    }


    if (code === 'not_found') {
      return {
        title: 'Not found',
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
