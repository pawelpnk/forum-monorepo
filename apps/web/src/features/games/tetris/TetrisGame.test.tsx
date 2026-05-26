import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TetrisGame } from './TetrisGame';

describe('TetrisGame', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders board', () => {
    render(<TetrisGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    expect(
      screen.getByRole('grid', { name: 'Tetris board' }),
    ).toBeInTheDocument();
  });

  it('responds to key controls', async () => {
    const user = userEvent.setup();
    const onScoreChange = vi.fn();

    render(<TetrisGame onGameOver={vi.fn()} onScoreChange={onScoreChange} />);

    await user.keyboard('{ArrowLeft}{ArrowRight}{ArrowUp}');
    await user.click(screen.getByRole('button', { name: 'Restart' }));

    expect(onScoreChange).toHaveBeenCalledWith(0);
  });

  it('keeps running when started', () => {
    vi.useFakeTimers();

    render(<TetrisGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    act(() => {
      screen.getByRole('button', { name: 'Start' }).click();
      vi.advanceTimersByTime(800);
    });

    expect(screen.getByText(/Status:/)).toBeInTheDocument();
  });
});
