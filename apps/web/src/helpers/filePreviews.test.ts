import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPreviewUrl, revokePreviewUrl } from './filePreviews';

const file = new File(['image'], 'image.jpg', { type: 'image/jpeg' });

describe('filePreviews', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('createPreviewUrl', () => {
    it('uses URL.createObjectURL when available', () => {
      const createObjectURL = vi.fn<(file: File) => string>(() => 'blob:image');
      vi.stubGlobal('URL', { ...URL, createObjectURL });

      expect(createPreviewUrl(file)).toBe('blob:image');
      expect(createObjectURL).toHaveBeenCalledWith(file);
    });

    it('falls back to the file name when object URLs are unavailable', () => {
      vi.stubGlobal('URL', { ...URL, createObjectURL: undefined });

      expect(createPreviewUrl(file)).toBe('image.jpg');
    });
  });

  describe('revokePreviewUrl', () => {
    it('uses URL.revokeObjectURL when available', () => {
      const revokeObjectURL = vi.fn<(url: string) => void>();
      vi.stubGlobal('URL', { ...URL, revokeObjectURL });

      revokePreviewUrl('blob:image');

      expect(revokeObjectURL).toHaveBeenCalledWith('blob:image');
    });

    it('no-ops when object URL revoke is unavailable', () => {
      vi.stubGlobal('URL', { ...URL, revokeObjectURL: undefined });

      expect(() => revokePreviewUrl('blob:image')).not.toThrow();
    });
  });
});
