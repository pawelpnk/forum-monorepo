import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { gamesSummaryResponse } from '../../hooks/queries/games/gameHookTestFixtures';
import { useGamesSummary } from '../../hooks/queries/games/useGamesSummary';
import { GamesPage } from './GamesPage';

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

vi.mock('../../hooks/queries/games/useGamesSummary', () => ({
  useGamesSummary: vi.fn(),
}));

describe('GamesPage', () => {
  it('renders Snake and Tetris cards', () => {
    vi.mocked(useGamesSummary).mockReturnValue({
      data: gamesSummaryResponse,
      error: null,
      isLoading: false,
    } as ReturnType<typeof useGamesSummary>);

    render(<GamesPage />);

    expect(screen.getByRole('heading', { name: 'Snake' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tetris' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Play Snake' })).toHaveAttribute(
      'href',
      '/games/snake',
    );
    expect(screen.getByRole('link', { name: 'Play Tetris' })).toHaveAttribute(
      'href',
      '/games/tetris',
    );
  });
});
