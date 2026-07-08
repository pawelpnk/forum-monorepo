import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { gameLeaderboardResponse } from '../../hooks/queries/games/gameHookTestFixtures';
import { useGameLeaderboard } from '../../hooks/queries/games/useGameLeaderboard';
import { useSubmitGameScore } from '../../hooks/queries/games/useSubmitGameScore';
import { useAuth } from '../../ui/auth/useAuth';
import { SpiderSolitairePage } from './SpiderSolitairePage';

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

describe('SpiderSolitairePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useGameLeaderboard).mockImplementation(
      (gameKey) =>
        ({
          data: {
            ...gameLeaderboardResponse,
            game_key: gameKey,
          },
          error: null,
          isLoading: false,
        }) as UseGameLeaderboardReturn,
    );
    vi.mocked(useSubmitGameScore).mockReturnValue({
      mutateAsync: vi.fn(),
      error: null,
      isPending: false,
    } as unknown as UseSubmitGameScoreReturn);
  });

  it('renders Spider Solitaire page with the easy leaderboard key', () => {
    render(<SpiderSolitairePage />);

    expect(
      screen.getByRole('heading', { name: 'Spider Solitaire' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('grid', { name: 'Spider Solitaire tableau' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'New Game' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restart' })).toBeInTheDocument();
    expect(useGameLeaderboard).toHaveBeenCalledWith('spider_solitaire_easy');
  });

  it('constrains the page shell so tableau overflow stays internal', () => {
    render(<SpiderSolitairePage />);

    expect(screen.getByTestId('spider-solitaire-page')).toHaveClass(
      'min-w-0',
      'max-w-full',
      'overflow-x-hidden',
    );
    expect(screen.getByTestId('spider-solitaire-layout')).toHaveClass(
      'min-w-0',
      'max-w-full',
    );
    expect(screen.getByTestId('spider-game-column')).toHaveClass(
      'min-w-0',
      'max-w-full',
    );
    expect(screen.getByTestId('spider-tableau-scroll')).toHaveClass(
      'overflow-x-auto',
    );
  });

  it('uses the medium leaderboard key when Medium is selected', () => {
    render(<SpiderSolitairePage />);

    fireEvent.change(screen.getByLabelText('Difficulty'), {
      target: { value: 'medium' },
    });

    expect(useGameLeaderboard).toHaveBeenLastCalledWith(
      'spider_solitaire_medium',
    );
  });

  it('uses the hard leaderboard key when Hard is selected', () => {
    render(<SpiderSolitairePage />);

    fireEvent.change(screen.getByLabelText('Difficulty'), {
      target: { value: 'hard' },
    });

    expect(useGameLeaderboard).toHaveBeenLastCalledWith(
      'spider_solitaire_hard',
    );
  });

  it('allows manual end submission and clears it on new game', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<SpiderSolitairePage />);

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
