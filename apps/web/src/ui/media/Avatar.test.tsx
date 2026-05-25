import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('renders an avatar image when avatar_url exists', () => {
    render(
      <Avatar
        size="md"
        user={{ username: 'alice', avatar_url: '/api/avatar.jpg' }}
      />,
    );

    const image = screen.getByRole('img', { name: 'alice avatar' });

    expect(image).toHaveAttribute('src', '/api/avatar.jpg');
  });

  it('renders a fallback initial when avatar_url is missing', () => {
    render(<Avatar size="sm" user={{ username: 'bob', avatar_url: null }} />);

    expect(screen.getByText('B')).toBeInTheDocument();
  });

  it('applies fixed size and circular classes', () => {
    render(<Avatar size="lg" user={{ username: 'carol' }} />);

    expect(screen.getByText('C')).toHaveClass('rounded-full', 'h-16', 'w-16');
  });
});
