import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { gameLeaderboardResponse } from '../../hooks/queries/games/gameHookTestFixtures';
import { useGameLeaderboard } from '../../hooks/queries/games/useGameLeaderboard';
import { useSubmitGameScore } from '../../hooks/queries/games/useSubmitGameScore';
import { useAuth } from '../../ui/auth/useAuth';
import { DinoRunnerPage } from './DinoRunnerPage';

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

describe('DinoRunnerPage', () => {
  const mutateAsync = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useGameLeaderboard).mockReturnValue({
      data: {
        ...gameLeaderboardResponse,
        game_key: 'dino_runner',
      },
      error: null,
      isLoading: false,
    } as UseGameLeaderboardReturn);
    vi.mocked(useSubmitGameScore).mockReturnValue({
      mutateAsync,
      error: null,
      isPending: false,
    } as unknown as UseSubmitGameScoreReturn);
  });

  it('renders Dino Runner page with the dino_runner leaderboard key', () => {
    render(<DinoRunnerPage />);

    expect(
      screen.getByRole('heading', { name: 'Dino Runner' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('application', { name: 'Dino Runner board' }),
    ).toBeInTheDocument();
    expect(useGameLeaderboard).toHaveBeenCalledWith('dino_runner');
  });

  it('submits final scores with the dino_runner game key', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<DinoRunnerPage />);

    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Submit score' }),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit score' }));

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          gameKey: 'dino_runner',
        }),
      );
    });
  });

  it('clears stale submission state when restarting from game controls', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<DinoRunnerPage />);

    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Submit score' }),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));

    expect(
      screen.queryByRole('button', { name: 'Submit score' }),
    ).not.toBeInTheDocument();
  });
});
