import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GameOverPanel } from './GameOverPanel';

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    className,
  }: {
    children: ReactNode;
    to: string;
    className?: string;
  }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

describe('GameOverPanel', () => {
  it('renders guest sign-in prompt', () => {
    render(
      <GameOverPanel
        score={100}
        isAuthenticated={false}
        isSubmitting={false}
        submitted={false}
        onSubmit={vi.fn()}
        onPlayAgain={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('link', { name: 'Sign in to save your score' }),
    ).toHaveAttribute('href', '/sign_in');
  });

  it('calls submit for authenticated users', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <GameOverPanel
        score={100}
        isAuthenticated
        isSubmitting={false}
        submitted={false}
        onSubmit={onSubmit}
        onPlayAgain={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Submit score' }));

    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('calls play again', async () => {
    const user = userEvent.setup();
    const onPlayAgain = vi.fn();

    render(
      <GameOverPanel
        score={100}
        isAuthenticated
        isSubmitting={false}
        submitted={false}
        onSubmit={vi.fn()}
        onPlayAgain={onPlayAgain}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Play again' }));

    expect(onPlayAgain).toHaveBeenCalledOnce();
  });

  it('prevents duplicate submit after submitted', () => {
    render(
      <GameOverPanel
        score={100}
        isAuthenticated
        isSubmitting={false}
        submitted
        onSubmit={vi.fn()}
        onPlayAgain={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Score submitted' }),
    ).toBeDisabled();
  });
});
