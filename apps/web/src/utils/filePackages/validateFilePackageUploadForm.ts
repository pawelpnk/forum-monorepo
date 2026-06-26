export type FilePackageUploadFormErrors = Partial<
  Record<'name' | 'files' | 'public_access', string>
>;

const maxTotalSizeBytes = 30 * 1024 * 1024;

type ValidateFilePackageUploadFormInput = {
  name: string;
  files: File[];
  publicAccess: boolean;
  totalSelectedSize: number;
};

export function validateFilePackageUploadForm({
  name,
  files,
  publicAccess,
  totalSelectedSize,
}: ValidateFilePackageUploadFormInput) {
  const errors: FilePackageUploadFormErrors = {};

  if (name.trim().length === 0) {
    errors.name = 'Name is required.';
  }

  if (files.length === 0) {
    errors.files = 'Select at least one file.';
  } else if (totalSelectedSize > maxTotalSizeBytes) {
    errors.files = 'Selected files must be 30 MB or less in total.';
  }

  if (typeof publicAccess !== 'boolean') {
    errors.public_access = 'Choose public or private access.';
  }

  return errors;
}
