import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { gameLeaderboardResponse } from '../../hooks/queries/games/gameHookTestFixtures';
import { useGameLeaderboard } from '../../hooks/queries/games/useGameLeaderboard';
import { useSubmitGameScore } from '../../hooks/queries/games/useSubmitGameScore';
import { useAuth } from '../../ui/auth/useAuth';
import { MinesweeperPage } from './MinesweeperPage';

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

describe('MinesweeperPage', () => {
  const mutateAsync = vi.fn();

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
      mutateAsync,
      error: null,
      isPending: false,
    } as unknown as UseSubmitGameScoreReturn);
  });

  it('renders Minesweeper page with the easy leaderboard key', () => {
    render(<MinesweeperPage />);

    expect(
      screen.getByRole('heading', { name: 'Minesweeper' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('grid', { name: 'Minesweeper board' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'New Game' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restart' })).toBeInTheDocument();
    expect(useGameLeaderboard).toHaveBeenCalledWith('minesweeper_easy');
  });

  it('uses the medium leaderboard key when Medium is selected', () => {
    render(<MinesweeperPage />);

    fireEvent.change(screen.getByLabelText('Difficulty'), {
      target: { value: 'medium' },
    });

    expect(useGameLeaderboard).toHaveBeenLastCalledWith('minesweeper_medium');
  });

  it('uses the hard leaderboard key when Hard is selected', () => {
    render(<MinesweeperPage />);

    fireEvent.change(screen.getByLabelText('Difficulty'), {
      target: { value: 'hard' },
    });

    expect(useGameLeaderboard).toHaveBeenLastCalledWith('minesweeper_hard');
  });

  it('changes leaderboard key when difficulty changes', () => {
    render(<MinesweeperPage />);

    fireEvent.change(screen.getByLabelText('Difficulty'), {
      target: { value: 'medium' },
    });
    fireEvent.change(screen.getByLabelText('Difficulty'), {
      target: { value: 'easy' },
    });

    expect(useGameLeaderboard).toHaveBeenNthCalledWith(1, 'minesweeper_easy');
    expect(useGameLeaderboard).toHaveBeenCalledWith('minesweeper_medium');
    expect(useGameLeaderboard).toHaveBeenLastCalledWith('minesweeper_easy');
  });

  it('does not expose score submission after a loss', () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);

    render(<MinesweeperPage />);

    fireEvent.click(screen.getByTestId('minesweeper-cell-0-0'));
    fireEvent.click(screen.getByTestId('minesweeper-cell-1-0'));

    expect(screen.getByText('lost')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Submit score' }),
    ).not.toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();

    randomSpy.mockRestore();
  });

  it('allows manual end submission and clears it on restart', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<MinesweeperPage />);

    fireEvent.click(screen.getByTestId('minesweeper-cell-0-0'));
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

    confirmSpy.mockRestore();
  });
});
