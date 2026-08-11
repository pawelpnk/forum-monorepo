import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { RootLayout } from './RootLayout';

vi.mock('@tanstack/react-router', () => ({
  Outlet: () => <div>Route content</div>,
}));

vi.mock('../ui/header/Header', () => ({
  Header: () => <header>Header</header>,
}));

vi.mock('../ui/footer/Footer', () => ({
  Footer: () => <footer>Footer</footer>,
}));

vi.mock('../ui/notifications/NotificationsStreamProvider', () => ({
  NotificationsStreamProvider: ({ children }: { children: ReactNode }) => (
    <>{children}</>
  ),
}));

vi.mock('../ui/restrictions/RestrictionModal', () => ({
  RestrictionModal: () => null,
}));

describe('RootLayout', () => {
  it('keeps the footer after a growing main area', () => {
    const { container } = render(<RootLayout />);

    const shell = container.firstElementChild;
    const main = screen.getByRole('main');

    expect(shell).toHaveClass('flex', 'min-h-screen', 'flex-col');
    expect(main).toHaveClass('flex-1');
    expect(screen.getByText('Route content')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });
});
