import { describe, expect, it } from 'vitest';
import { filePackageUploadSchema } from './schemas';

describe('filePackageUploadSchema', () => {
  it('parses valid package upload values', () => {
    const file = new File(['alpha'], 'alpha.txt');

    expect(
      filePackageUploadSchema.parse({
        name: 'Launch files',
        files: [file],
        password: 'secret',
        public_access: true,
      }),
    ).toEqual({
      name: 'Launch files',
      files: [file],
      password: 'secret',
      public_access: true,
    });
  });

  it('validates required name, files, and public access boolean', () => {
    const result = filePackageUploadSchema.safeParse({
      name: '  ',
      files: [],
      password: '',
      public_access: 'yes',
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error.flatten().fieldErrors).toEqual({
      name: ['Name is required.'],
      files: ['Select at least one file.'],
      public_access: ['Choose public or private access.'],
    });
  });

  it('validates selected file total size', () => {
    const file = new File(['alpha'], 'alpha.txt');

    Object.defineProperty(file, 'size', {
      value: 31 * 1024 * 1024,
    });

    const result = filePackageUploadSchema.safeParse({
      name: 'Large package',
      files: [file],
      password: '',
      public_access: true,
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error.flatten().fieldErrors).toEqual({
      files: ['Selected files must be 30 MB or less in total.'],
    });
  });
});
