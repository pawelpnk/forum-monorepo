import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { ImageAttachment } from '@forum/shared';
import { ImageGrid } from './ImageGrid';

const image: ImageAttachment = {
  id: 1,
  url: '/api/full.jpg',
  thumbnail_url: '/api/thumb.jpg',
  width: 800,
  height: 600,
};

describe('ImageGrid', () => {
  it('renders attached images with thumbnail URLs', () => {
    render(<ImageGrid images={[image]} />);

    expect(
      screen.getByRole('img', { name: 'Attached upload' }),
    ).toHaveAttribute('src', '/api/thumb.jpg');
  });

  it('opens a lightbox when an image is clicked', async () => {
    const user = userEvent.setup();

    render(<ImageGrid images={[image]} />);

    await user.click(screen.getByRole('button'));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Attachment preview' }),
    ).toHaveAttribute('src', '/api/full.jpg');
  });
});
