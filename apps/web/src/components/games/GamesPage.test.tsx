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
  it('renders game cards', () => {
    vi.mocked(useGamesSummary).mockReturnValue({
      data: gamesSummaryResponse,
      error: null,
      isLoading: false,
    } as ReturnType<typeof useGamesSummary>);

    render(<GamesPage />);

    expect(screen.getByRole('heading', { name: 'Snake' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tetris' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Breakout' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'DX-Ball' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '2048' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Minesweeper' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Spider Solitaire' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Play Snake' })).toHaveAttribute(
      'href',
      '/games/snake',
    );
    expect(screen.getByRole('link', { name: 'Play Tetris' })).toHaveAttribute(
      'href',
      '/games/tetris',
    );
    expect(screen.getByRole('link', { name: 'Play Breakout' })).toHaveAttribute(
      'href',
      '/games/breakout',
    );
    expect(screen.getByRole('link', { name: 'Play DX-Ball' })).toHaveAttribute(
      'href',
      '/games/dx-ball',
    );
    expect(screen.getByRole('link', { name: 'Play 2048' })).toHaveAttribute(
      'href',
      '/games/2048',
    );
    expect(
      screen.getByRole('link', { name: 'Play Minesweeper' }),
    ).toHaveAttribute('href', '/games/minesweeper');
    expect(
      screen.getByRole('link', { name: 'Play Spider Solitaire' }),
    ).toHaveAttribute('href', '/games/spider-solitaire');
  });
});
