export type ApiError = {
  error: {
    code: string;
    message: string;
    details: Record<string, unknown>;
  };
};

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isApiError(value: unknown): value is ApiError {
  if (!isPlainObject(value)) return false;

  const err = value.error;
  if (!isPlainObject(err)) return false;

  return (
    typeof err.code === 'string' &&
    typeof err.message === 'string' &&
    isPlainObject(err.details)
  );
}
