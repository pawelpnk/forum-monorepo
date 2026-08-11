import { render, screen, within } from '@testing-library/react';
import type { MouseEvent, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Footer } from './Footer';

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    className,
    onClick,
  }: {
    children: ReactNode;
    to: string;
    className?: string;
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  }) => (
    <a
      href={to}
      className={className}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
    >
      {children}
    </a>
  ),
}));

describe('Footer', () => {
  it('links to legal and contact pages', () => {
    render(<Footer />);

    const footerNavigation = within(
      screen.getByRole('navigation', { name: 'Legal navigation' }),
    );

    expect(
      footerNavigation.getByRole('link', { name: 'Terms' }),
    ).toHaveAttribute('href', '/terms');
    expect(
      footerNavigation.getByRole('link', { name: 'Privacy' }),
    ).toHaveAttribute('href', '/privacy');
    expect(
      footerNavigation.getByRole('link', { name: 'Contact' }),
    ).toHaveAttribute('href', '/contact');
    expect(footerNavigation.getAllByText('·')).toHaveLength(2);
  });
});
