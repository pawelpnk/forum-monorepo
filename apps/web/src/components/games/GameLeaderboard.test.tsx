import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ApiError } from '@forum/shared';
import { gameLeaderboardItem } from '../../hooks/queries/games/gameHookTestFixtures';
import { GameLeaderboard } from './GameLeaderboard';

describe('GameLeaderboard', () => {
  it('renders loading state', () => {
    render(
      <GameLeaderboard
        items={[]}
        currentUserId={null}
        isLoading
        error={null}
      />,
    );

    expect(screen.getByText('Loading leaderboard...')).toBeInTheDocument();
  });

  it('renders error state', () => {
    const error: ApiError = {
      error: { code: 'server_error', message: 'Nope', details: {} },
    };

    render(
      <GameLeaderboard
        items={[]}
        currentUserId={null}
        isLoading={false}
        error={error}
      />,
    );

    expect(screen.getByText('Nope')).toBeInTheDocument();
  });

  it('renders empty state', () => {
    render(
      <GameLeaderboard
        items={[]}
        currentUserId={null}
        isLoading={false}
        error={null}
      />,
    );

    expect(screen.getByText('No scores yet')).toBeInTheDocument();
  });

  it('renders rows and highlights current user', () => {
    render(
      <GameLeaderboard
        items={[gameLeaderboardItem]}
        currentUserId={1}
        isLoading={false}
        error={null}
      />,
    );

    expect(screen.getByText('player')).toBeInTheDocument();
    expect(screen.getByText('1200')).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveClass('bg-sky-50');
  });
});
