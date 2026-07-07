import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TwentyFortyEightGame } from './TwentyFortyEightGame';

describe('TwentyFortyEightGame', () => {
  it('renders board and controls', () => {
    render(
      <TwentyFortyEightGame
        random={() => 0}
        onGameOver={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('grid', { name: '2048 board' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'New Game' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restart' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'End Run' })).toBeInTheDocument();
    expect(filledTiles()).toHaveLength(2);
  });

  it('moves with keyboard controls', () => {
    const onScoreChange = vi.fn();

    render(
      <TwentyFortyEightGame
        initialState={{
          board: [
            [2, 2, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
          ],
          score: 0,
          moves: 0,
          status: 'ready',
          hasWon: false,
        }}
        random={() => 0}
        onGameOver={vi.fn()}
        onScoreChange={onScoreChange}
      />,
    );

    fireEvent.keyDown(window, { key: 'ArrowLeft' });

    expect(screen.getAllByText('4').length).toBeGreaterThan(0);
    expect(onScoreChange).toHaveBeenCalledWith(4);
  });

  it('moves with touch direction controls', () => {
    render(
      <TwentyFortyEightGame
        initialState={{
          board: [
            [2, 2, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
          ],
          score: 0,
          moves: 0,
          status: 'ready',
          hasWon: false,
        }}
        random={() => 0}
        onGameOver={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Move left' }));

    expect(screen.getAllByText('4').length).toBeGreaterThan(0);
  });

  it('ends manually and reports it once', async () => {
    const onGameOver = vi.fn();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <TwentyFortyEightGame
        random={() => 0}
        onGameOver={onGameOver}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));
    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));

    await waitFor(() => expect(onGameOver).toHaveBeenCalledTimes(1));
    expect(onGameOver).toHaveBeenCalledWith(
      0,
      expect.objectContaining({ run_end_reason: 'manual' }),
    );
    confirmSpy.mockRestore();
  });
});

function filledTiles() {
  return Array.from(
    screen
      .getByRole('grid', { name: '2048 board' })
      .querySelectorAll('[data-tile-value]'),
  ).filter((tile) => tile.getAttribute('data-tile-value') !== '0');
}
