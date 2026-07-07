import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { gameLeaderboardResponse } from '../../hooks/queries/games/gameHookTestFixtures';
import { useGameLeaderboard } from '../../hooks/queries/games/useGameLeaderboard';
import { useSubmitGameScore } from '../../hooks/queries/games/useSubmitGameScore';
import { useAuth } from '../../ui/auth/useAuth';
import { TwentyFortyEightPage } from './TwentyFortyEightPage';

vi.mock('../../hooks/queries/games/useGameLeaderboard', () => ({
  useGameLeaderboard: vi.fn(),
}));

vi.mock('../../hooks/queries/games/useSubmitGameScore', () => ({
  useSubmitGameScore: vi.fn(),
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseGameLeaderboardReturn = ReturnType<typeof useGameLeaderboard>;
type UseSubmitGameScoreReturn = ReturnType<typeof useSubmitGameScore>;

function createUseAuthMock(): UseAuthReturn {
  return {
    user: {
      id: 1,
      email: 'player@example.com',
      username: 'player',
      role: 'member',
    },
    status: 'authenticated',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
  };
}

describe('TwentyFortyEightPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useGameLeaderboard).mockReturnValue({
      data: {
        ...gameLeaderboardResponse,
        game_key: 'twenty_forty_eight',
      },
      error: null,
      isLoading: false,
    } as UseGameLeaderboardReturn);
    vi.mocked(useSubmitGameScore).mockReturnValue({
      mutateAsync: vi.fn(),
      error: null,
      isPending: false,
    } as unknown as UseSubmitGameScoreReturn);
  });

  it('renders 2048 page with the twenty_forty_eight leaderboard key', () => {
    render(<TwentyFortyEightPage />);

    expect(screen.getByRole('heading', { name: '2048' })).toBeInTheDocument();
    expect(
      screen.getByRole('grid', { name: '2048 board' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'New Game' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restart' })).toBeInTheDocument();
    expect(useGameLeaderboard).toHaveBeenCalledWith('twenty_forty_eight');
  });

  it('clears stale submission state when a new game starts in the game panel', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<TwentyFortyEightPage />);

    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Submit score' }),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'New Game' }));

    expect(
      screen.queryByRole('button', { name: 'Submit score' }),
    ).not.toBeInTheDocument();

    confirmSpy.mockRestore();
  });
});
