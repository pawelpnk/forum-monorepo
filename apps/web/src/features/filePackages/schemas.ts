import { z } from 'zod';

const maxTotalSizeBytes = 30 * 1024 * 1024;

export const filePackageUploadSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  files: z
    .array(z.instanceof(File))
    .min(1, 'Select at least one file.')
    .refine(
      (files) =>
        files.reduce((total, file) => total + file.size, 0) <=
        maxTotalSizeBytes,
      'Selected files must be 30 MB or less in total.',
    ),
  password: z.string(),
  public_access: z.boolean({
    error: 'Choose public or private access.',
  }),
});

export type FilePackageUploadFormValues = z.infer<
  typeof filePackageUploadSchema
>;
