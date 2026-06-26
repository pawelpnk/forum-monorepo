import { describe, expect, it } from 'vitest';
import { validateFilePackageUploadForm } from './validateFilePackageUploadForm';

describe('validateFilePackageUploadForm', () => {
  it('returns no errors for a valid package upload form', () => {
    const file = new File(['alpha'], 'alpha.txt');

    expect(
      validateFilePackageUploadForm({
        name: 'Launch files',
        files: [file],
        publicAccess: true,
        totalSelectedSize: file.size,
      }),
    ).toEqual({});
  });

  it('validates required name, files, and public access boolean', () => {
    expect(
      validateFilePackageUploadForm({
        name: '  ',
        files: [],
        publicAccess: 'yes' as unknown as boolean,
        totalSelectedSize: 0,
      }),
    ).toEqual({
      name: 'Name is required.',
      files: 'Select at least one file.',
      public_access: 'Choose public or private access.',
    });
  });

  it('validates selected file total size', () => {
    const file = new File(['alpha'], 'alpha.txt');

    expect(
      validateFilePackageUploadForm({
        name: 'Large package',
        files: [file],
        publicAccess: true,
        totalSelectedSize: 31 * 1024 * 1024,
      }),
    ).toEqual({
      files: 'Selected files must be 30 MB or less in total.',
    });
  });
});
