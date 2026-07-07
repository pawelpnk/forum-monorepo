import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SnakeGame } from './SnakeGame';

describe('SnakeGame', () => {
  afterEach(() => {
    vi.restoreAllMocks();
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

  it('renders compact mobile layout with controls directly below the board', () => {
    render(<SnakeGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);
    const compactStatus = screen.getByRole('group', {
      name: 'Compact game status',
    });
    const board = screen.getByRole('grid', { name: 'Snake board' });
    const touchControls = screen.getByRole('group', { name: 'Touch controls' });

    expect(compactStatus).toHaveClass('lg:hidden');
    expect(touchControls).toHaveClass('lg:hidden');
    expect(board.previousElementSibling).toBe(compactStatus);
    expect(touchControls.previousElementSibling).toBe(board);
    expect(screen.getByRole('button', { name: 'Move up' })).toHaveClass(
      'touch-none',
    );
    expect(
      screen.getByRole('button', { name: 'Restart game' }),
    ).toBeInTheDocument();
  });

  it('moves with touch controls', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    vi.useFakeTimers();

    render(<SnakeGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    expect(snakeCellIndexes()).toEqual([208, 209, 210]);

    const moveUp = screen.getByRole('button', { name: 'Move up' });
    const pointerDown = new Event('pointerdown', {
      bubbles: true,
      cancelable: true,
    });
    fireEvent(moveUp, pointerDown);

    expect(pointerDown.defaultPrevented).toBe(true);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(220);
    });

    expect(snakeCellIndexes()).toEqual([190, 209, 210]);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Move left' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(220);
    });

    expect(snakeCellIndexes()).toEqual([189, 190, 210]);
  });

  it('blocks touch movement while paused and resumes', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    vi.useFakeTimers();

    render(<SnakeGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Start game' }));
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Pause game' }));

    const pausedCells = snakeCellIndexes();

    expect(screen.getAllByText('paused').length).toBeGreaterThan(0);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Move up' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(snakeCellIndexes()).toEqual(pausedCells);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Resume game' }));
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Move up' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(220);
    });

    expect(snakeCellIndexes()).toEqual([190, 209, 210]);
  });

  it('restarts from mobile touch controls', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    vi.useFakeTimers();

    render(<SnakeGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Move up' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(220);
    });

    expect(snakeCellIndexes()).toEqual([190, 209, 210]);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Restart game' }));

    expect(snakeCellIndexes()).toEqual([208, 209, 210]);
    expect(screen.getAllByText('ready').length).toBeGreaterThan(0);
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

  it('ends a run manually and reports it once', async () => {
    const onGameOver = vi.fn();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<SnakeGame onGameOver={onGameOver} onScoreChange={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));
    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));

    expect(confirmSpy).toHaveBeenCalledWith(
      'End this run and submit your current score?',
    );
    await waitFor(() => expect(onGameOver).toHaveBeenCalledTimes(1));
    expect(onGameOver).toHaveBeenCalledWith(
      0,
      expect.objectContaining({ run_end_reason: 'manual' }),
    );
    expect(screen.getAllByText('game_over').length).toBeGreaterThan(0);
  });
});

function snakeCellIndexes() {
  const cells = screen
    .getByRole('grid', { name: 'Snake board' })
    .querySelectorAll('[role="gridcell"]');

  return Array.from(cells).flatMap((cell, index) =>
    cell.getAttribute('data-cell-kind') === 'snake' ? [index] : [],
  );
}
