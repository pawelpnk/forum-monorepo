import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ImageUploadInput } from './ImageUploadInput';

const onFilesChange = vi.fn<(files: File[]) => void>();

function imageFile(name = 'image.jpg') {
  return new File(['image'], name, { type: 'image/jpeg' });
}

describe('ImageUploadInput', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('adds JPG and PNG files', async () => {
    const user = userEvent.setup();
    const jpeg = imageFile();
    const png = new File(['image'], 'image.png', { type: 'image/png' });

    render(
      <ImageUploadInput
        files={[]}
        inputId="images"
        maxCount={5}
        onFilesChange={onFilesChange}
      />,
    );

    await user.upload(screen.getByLabelText('Add images'), [jpeg, png]);

    expect(onFilesChange).toHaveBeenCalledWith([jpeg, png]);
  });

  it('rejects unsupported files', async () => {
    const user = userEvent.setup();
    const gif = new File(['image'], 'image.gif', { type: 'image/gif' });

    render(
      <ImageUploadInput
        files={[]}
        inputId="images"
        maxCount={5}
        onFilesChange={onFilesChange}
      />,
    );

    await user.upload(screen.getByLabelText('Add images'), gif);

    expect(onFilesChange).not.toHaveBeenCalled();
  });

  it('removes selected files', async () => {
    const user = userEvent.setup();
    const file = imageFile();

    render(
      <ImageUploadInput
        files={[file]}
        inputId="images"
        maxCount={5}
        onFilesChange={onFilesChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(onFilesChange).toHaveBeenCalledWith([]);
  });

  it('renders previews and revokes preview URLs on cleanup', () => {
    const file = imageFile();
    const createObjectURL = vi.fn<(file: File) => string>(() => 'blob:image');
    const revokeObjectURL = vi.fn<(url: string) => void>();
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL });

    const { unmount } = render(
      <ImageUploadInput
        files={[file]}
        inputId="images"
        maxCount={5}
        onFilesChange={onFilesChange}
      />,
    );

    expect(screen.getByAltText('image.jpg')).toHaveAttribute(
      'src',
      'blob:image',
    );

    unmount();

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:image');
  });
});
