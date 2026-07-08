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
    expect(
      screen.getByRole('heading', { name: 'Dino Runner' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '2048' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Minesweeper' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Spider Solitaire' }),
    ).toBeInTheDocument();

    const playLinks = screen.getAllByRole('link', { name: 'Play' });

    expect(playLinks).toHaveLength(8);
    expect(playLinks.map((link) => link.getAttribute('href'))).toEqual([
      '/games/snake',
      '/games/tetris',
      '/games/breakout',
      '/games/dx-ball',
      '/games/dino-runner',
      '/games/2048',
      '/games/minesweeper',
      '/games/spider-solitaire',
    ]);
    playLinks.forEach((link) => {
      expect(link).toHaveTextContent(/^Play$/);
      expect(link).toHaveClass('w-full', 'sm:w-24', 'justify-center');
    });
  });
});
