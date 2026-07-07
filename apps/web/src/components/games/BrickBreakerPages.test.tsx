import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { gameLeaderboardResponse } from '../../hooks/queries/games/gameHookTestFixtures';
import { useGameLeaderboard } from '../../hooks/queries/games/useGameLeaderboard';
import { useSubmitGameScore } from '../../hooks/queries/games/useSubmitGameScore';
import { useAuth } from '../../ui/auth/useAuth';
import { BreakoutPage } from './BreakoutPage';
import { DxBallPage } from './DxBallPage';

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

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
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
    ...overrides,
  };
}

function mockGamePageHooks(gameKey: 'breakout' | 'dx_ball') {
  vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  vi.mocked(useGameLeaderboard).mockReturnValue({
    data: {
      ...gameLeaderboardResponse,
      game_key: gameKey,
    },
    error: null,
    isLoading: false,
  } as UseGameLeaderboardReturn);
  vi.mocked(useSubmitGameScore).mockReturnValue({
    mutateAsync: vi.fn(),
    error: null,
    isPending: false,
  } as unknown as UseSubmitGameScoreReturn);
}

describe('brick breaker pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders Breakout page with the breakout leaderboard key', () => {
    mockGamePageHooks('breakout');

    const { container } = render(<BreakoutPage />);

    expect(
      screen.getByRole('heading', { name: 'Breakout' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Breakout board' }),
    ).toBeInTheDocument();
    expect(container.querySelector('section')).toHaveClass(
      'xl:w-[min(calc(100vw-4rem),112rem)]',
    );
    expect(useGameLeaderboard).toHaveBeenCalledWith('breakout');
  });

  it('clears stale score submission when Breakout restarts from game controls', async () => {
    mockGamePageHooks('breakout');
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<BreakoutPage />);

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

  it('renders DX-Ball page with the dx_ball leaderboard key', () => {
    mockGamePageHooks('dx_ball');

    const { container } = render(<DxBallPage />);

    expect(
      screen.getByRole('heading', { name: 'DX-Ball' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'DX-Ball board' }),
    ).toBeInTheDocument();
    expect(container.querySelector('section')).toHaveClass(
      'xl:w-[min(calc(100vw-4rem),112rem)]',
    );
    expect(useGameLeaderboard).toHaveBeenCalledWith('dx_ball');
  });
});
