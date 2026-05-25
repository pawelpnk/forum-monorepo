import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ImageAttachment } from '@forum/shared';
import { ImageLightbox } from './ImageLightbox';

const image: ImageAttachment = {
  id: 1,
  url: '/api/full.jpg',
  thumbnail_url: '/api/thumb.jpg',
  width: 800,
  height: 600,
};

describe('ImageLightbox', () => {
  it('renders the selected image', () => {
    render(<ImageLightbox image={image} onClose={vi.fn()} />);

    expect(
      screen.getByRole('img', { name: 'Attachment preview' }),
    ).toHaveAttribute('src', '/api/full.jpg');
  });

  it('calls onClose from the close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(<ImageLightbox image={image} onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders nothing without an image', () => {
    const { container } = render(
      <ImageLightbox image={null} onClose={vi.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
