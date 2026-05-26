import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SnakeGame } from './SnakeGame';

describe('SnakeGame', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders board', () => {
    render(<SnakeGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    expect(
      screen.getByRole('grid', { name: 'Snake board' }),
    ).toBeInTheDocument();
  });

  it('responds to key press and can reset', async () => {
    const user = userEvent.setup();
    const onScoreChange = vi.fn();

    render(<SnakeGame onGameOver={vi.fn()} onScoreChange={onScoreChange} />);

    await user.keyboard('{ArrowDown}');
    await user.click(screen.getByRole('button', { name: 'Restart' }));

    expect(onScoreChange).toHaveBeenCalledWith(0);
  });

  it('calls onGameOver', async () => {
    vi.useFakeTimers();
    const onGameOver = vi.fn();

    render(
      <SnakeGame
        onGameOver={onGameOver}
        onScoreChange={vi.fn()}
        boardWidth={4}
        boardHeight={4}
      />,
    );

    await act(async () => {
      screen.getByRole('button', { name: 'Start' }).click();
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(onGameOver).toHaveBeenCalled();
  });
});
