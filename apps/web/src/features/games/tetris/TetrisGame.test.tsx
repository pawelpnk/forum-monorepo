import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TetrisGame } from './TetrisGame';

describe('TetrisGame', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('renders board', () => {
    render(<TetrisGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    expect(
      screen.getByRole('grid', { name: 'Tetris board' }),
    ).toBeInTheDocument();
  });

  it('shows next piece preview', () => {
    render(<TetrisGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    expect(
      screen.getByRole('group', { name: 'Compact game status' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Mobile next piece: O' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Next piece: O' }),
    ).toBeInTheDocument();
  });

  it('toggles landing guide', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <TetrisGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />,
    );
    const [landingGuide] = screen.getAllByRole('checkbox', {
      name: 'Landing guide',
    });

    expect(landingGuide).toBeChecked();
    expect(
      container.querySelectorAll('[data-cell-kind="ghost"]').length,
    ).toBeGreaterThan(0);

    await user.click(landingGuide);

    screen
      .getAllByRole('checkbox', { name: 'Landing guide' })
      .forEach((checkbox) => expect(checkbox).not.toBeChecked());
    expect(container.querySelectorAll('[data-cell-kind="ghost"]')).toHaveLength(
      0,
    );
  });

  it('renders compact mobile layout with controls directly below the board', () => {
    render(<TetrisGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);
    const compactStatus = screen.getByRole('group', {
      name: 'Compact game status',
    });
    const board = screen.getByRole('grid', { name: 'Tetris board' });
    const touchControls = screen.getByRole('group', { name: 'Touch controls' });
    const desktopDetails = screen.getByLabelText('Tetris details');

    expect(compactStatus).toHaveClass('lg:hidden');
    expect(touchControls).toHaveClass('lg:hidden');
    expect(desktopDetails).toHaveClass('hidden');
    expect(board.previousElementSibling).toBe(compactStatus);
    expect(touchControls.previousElementSibling).toBe(board);
    expect(screen.getByRole('button', { name: 'Move left' })).toHaveClass(
      'touch-none',
    );
    expect(
      screen.getByRole('button', { name: 'Hard drop' }),
    ).toBeInTheDocument();
  });

  it('keeps desktop action controls in one row separate from End Run', () => {
    render(<TetrisGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    const controls = screen.getByRole('button', {
      name: 'Start',
    }).parentElement;
    const endRun = screen.getByRole('button', { name: 'End Run' });

    expect(controls).toHaveClass('grid', 'grid-cols-3', 'gap-1');
    expect(controls?.className).toContain('[&_button]:w-full');
    expect(controls?.className).toContain('[&_button]:px-1.5');
    expect(controls).not.toHaveClass('flex-wrap');
    expect(controls).not.toContainElement(endRun);
    expect(endRun.parentElement).toHaveClass('border-t', 'pt-3');
  });

  it('moves piece with touch left and right controls', () => {
    render(<TetrisGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Start game' }));
    expect(activeCellIndexes()).toEqual([4, 13, 14, 15]);

    const moveLeft = screen.getByRole('button', { name: 'Move left' });
    const pointerDown = new Event('pointerdown', {
      bubbles: true,
      cancelable: true,
    });
    fireEvent(moveLeft, pointerDown);

    expect(pointerDown.defaultPrevented).toBe(true);
    expect(activeCellIndexes()).toEqual([3, 12, 13, 14]);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Move right' }));

    expect(activeCellIndexes()).toEqual([4, 13, 14, 15]);
  });

  it('rotates and soft-drops with touch controls', () => {
    render(<TetrisGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Start game' }));
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Rotate piece' }));

    expect(activeCellIndexes()).toEqual([3, 13, 14, 23]);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Soft drop' }));

    expect(activeCellIndexes()).toEqual([13, 23, 24, 33]);
  });

  it('hard-drops with touch controls', () => {
    const { container } = render(
      <TetrisGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />,
    );

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Start game' }));
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Hard drop' }));

    expect(activeCellIndexes()).toEqual([4, 5, 14, 15]);
    expect(
      container.querySelectorAll('[data-cell-kind="filled"]'),
    ).toHaveLength(4);
  });

  it('ignores touch movement while paused and resumes from touch controls', () => {
    render(<TetrisGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Start game' }));
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Pause game' }));

    const pausedCells = activeCellIndexes();

    expect(screen.getAllByText('paused').length).toBeGreaterThan(0);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Move left' }));

    expect(activeCellIndexes()).toEqual(pausedCells);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Resume game' }));

    expect(screen.getAllByText('playing').length).toBeGreaterThan(0);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Move left' }));

    expect(activeCellIndexes()).toEqual([3, 12, 13, 14]);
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

  it('ends a run manually and reports it once', async () => {
    const onGameOver = vi.fn();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<TetrisGame onGameOver={onGameOver} onScoreChange={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));
    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));

    await waitFor(() => expect(onGameOver).toHaveBeenCalledTimes(1));
    expect(onGameOver).toHaveBeenCalledWith(
      0,
      expect.objectContaining({ run_end_reason: 'manual' }),
    );
    expect(screen.getAllByText('game_over').length).toBeGreaterThan(0);
  });
});

function activeCellIndexes() {
  const cells = screen
    .getByRole('grid', { name: 'Tetris board' })
    .querySelectorAll('[role="gridcell"]');

  return Array.from(cells).flatMap((cell, index) =>
    cell.getAttribute('data-cell-kind') === 'active' ? [index] : [],
  );
}
