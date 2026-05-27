import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LoungeAuthor } from './LoungeAuthor';

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    params,
    className,
  }: {
    children: ReactNode;
    params?: Record<string, string>;
    className?: string;
  }) => (
    <a
      href={params?.username ? `/users/${params.username}` : '#'}
      className={className}
    >
      {children}
    </a>
  ),
}));

describe('LoungeAuthor', () => {
  it('renders username link', () => {
    render(
      <LoungeAuthor
        author={{ id: 1, username: 'alice', role: 'member', online: true }}
      />,
    );

    expect(screen.getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(screen.getByLabelText('Online')).toBeInTheDocument();
  });

  it('renders admin badge only for admins', () => {
    const { rerender } = render(
      <LoungeAuthor author={{ id: 1, username: 'alice', role: 'member' }} />,
    );

    expect(screen.queryByText('Admin')).not.toBeInTheDocument();

    rerender(
      <LoungeAuthor author={{ id: 2, username: 'admin', role: 'admin' }} />,
    );

    expect(screen.getByText('Admin')).toBeInTheDocument();
  });
});
