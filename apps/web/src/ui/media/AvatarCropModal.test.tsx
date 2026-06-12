import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UploadAvatarCrop } from '@forum/shared';
import { createPreviewUrl, revokePreviewUrl } from '../../helpers/filePreviews';
import { AvatarCropModal } from './AvatarCropModal';

vi.mock('../../helpers/filePreviews', () => ({
  createPreviewUrl: vi.fn(),
  revokePreviewUrl: vi.fn(),
}));

function avatarFile() {
  return new File(['avatar'], 'avatar.jpg', { type: 'image/jpeg' });
}

function renderAvatarCropModal({
  file = avatarFile(),
  isPending = false,
  onCancel,
  onConfirm,
}: {
  file?: File | null;
  isPending?: boolean;
  onCancel?: () => void;
  onConfirm?: (crop: UploadAvatarCrop) => void;
} = {}) {
  const resolvedOnCancel = onCancel ?? vi.fn<() => void>();
  const resolvedOnConfirm =
    onConfirm ?? vi.fn<(crop: UploadAvatarCrop) => void>();
  const result = render(
    <AvatarCropModal
      file={file}
      isPending={isPending}
      onCancel={resolvedOnCancel}
      onConfirm={resolvedOnConfirm}
    />,
  );

  return {
    ...result,
    onCancel: resolvedOnCancel,
    onConfirm: resolvedOnConfirm,
  };
}

function loadPreviewImage() {
  const image = screen.getByRole('img', { name: 'Avatar crop preview' });

  Object.defineProperty(image, 'naturalWidth', {
    configurable: true,
    value: 1000,
  });
  Object.defineProperty(image, 'naturalHeight', {
    configurable: true,
    value: 500,
  });

  fireEvent.load(image);
}

describe('AvatarCropModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createPreviewUrl).mockReturnValue('blob:test-preview');
  });

  it('does not render when file is null', () => {
    renderAvatarCropModal({ file: null });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(createPreviewUrl).not.toHaveBeenCalled();
  });

  it('creates a preview URL when file exists', () => {
    const file = avatarFile();

    renderAvatarCropModal({ file });

    expect(createPreviewUrl).toHaveBeenCalledWith(file);
    const image = screen.getByRole('img', {
      name: 'Avatar crop preview',
    }) as HTMLImageElement;

    expect(image.getAttribute('src')).toBe('blob:test-preview');
  });

  it('revokes the preview URL on unmount', () => {
    const { unmount } = renderAvatarCropModal();

    unmount();

    expect(revokePreviewUrl).toHaveBeenCalledWith('blob:test-preview');
  });

  it('initializes image size after image load', () => {
    renderAvatarCropModal();

    const zoomInput = screen.getByLabelText('Zoom') as HTMLInputElement;
    const horizontalInput = screen.getByLabelText(
      'Horizontal position',
    ) as HTMLInputElement;
    const saveButton = screen.getByRole('button', {
      name: 'Save avatar',
    }) as HTMLButtonElement;

    expect(zoomInput.disabled).toBe(true);
    expect(horizontalInput.disabled).toBe(true);
    expect(saveButton.disabled).toBe(true);

    loadPreviewImage();

    expect(zoomInput.disabled).toBe(false);
    expect(horizontalInput.disabled).toBe(false);
    expect(saveButton.disabled).toBe(false);
  });

  it('calls onCancel', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn<() => void>();

    renderAvatarCropModal({ onCancel });

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('calls onConfirm with centered crop values', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn<(crop: UploadAvatarCrop) => void>();

    renderAvatarCropModal({ onConfirm });
    loadPreviewImage();

    await user.click(screen.getByRole('button', { name: 'Save avatar' }));

    expect(onConfirm).toHaveBeenCalledWith({
      crop_x: 250,
      crop_y: 0,
      crop_width: 500,
      crop_height: 500,
    });
  });

  it('updates crop when zoom changes', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn<(crop: UploadAvatarCrop) => void>();

    renderAvatarCropModal({ onConfirm });
    loadPreviewImage();
    fireEvent.change(screen.getByLabelText('Zoom'), {
      target: { value: '0.5' },
    });

    await user.click(screen.getByRole('button', { name: 'Save avatar' }));

    expect(onConfirm).toHaveBeenCalledWith({
      crop_x: 250,
      crop_y: 0,
      crop_width: 250,
      crop_height: 250,
    });
  });

  it('updates horizontal position', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn<(crop: UploadAvatarCrop) => void>();

    renderAvatarCropModal({ onConfirm });
    loadPreviewImage();
    fireEvent.change(screen.getByLabelText('Horizontal position'), {
      target: { value: '400' },
    });

    await user.click(screen.getByRole('button', { name: 'Save avatar' }));

    expect(onConfirm).toHaveBeenCalledWith({
      crop_x: 400,
      crop_y: 0,
      crop_width: 500,
      crop_height: 500,
    });
  });

  it('updates vertical position', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn<(crop: UploadAvatarCrop) => void>();

    renderAvatarCropModal({ onConfirm });
    loadPreviewImage();
    fireEvent.change(screen.getByLabelText('Zoom'), {
      target: { value: '0.5' },
    });
    fireEvent.change(screen.getByLabelText('Vertical position'), {
      target: { value: '120' },
    });

    await user.click(screen.getByRole('button', { name: 'Save avatar' }));

    expect(onConfirm).toHaveBeenCalledWith({
      crop_x: 250,
      crop_y: 120,
      crop_width: 250,
      crop_height: 250,
    });
  });

  it('disables Save avatar before image load', () => {
    renderAvatarCropModal();

    const saveButton = screen.getByRole('button', {
      name: 'Save avatar',
    }) as HTMLButtonElement;

    expect(saveButton.disabled).toBe(true);
  });

  it('disables actions when isPending is true', () => {
    renderAvatarCropModal({ isPending: true });
    loadPreviewImage();

    const uploadButton = screen.getByRole('button', {
      name: 'Uploading...',
    }) as HTMLButtonElement;
    const cancelButton = screen.getByRole('button', {
      name: 'Cancel',
    }) as HTMLButtonElement;

    expect(uploadButton.disabled).toBe(true);
    expect(cancelButton.disabled).toBe(true);
  });
});
