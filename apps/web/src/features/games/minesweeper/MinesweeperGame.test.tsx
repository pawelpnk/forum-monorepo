import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MinesweeperGame } from './MinesweeperGame';

describe('MinesweeperGame', () => {
  it('renders board, controls, and difficulty selector', () => {
    render(
      <MinesweeperGame
        random={() => 0}
        onGameOver={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('grid', { name: 'Minesweeper board' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: 'Minesweeper controls' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'New Game' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restart' })).toBeInTheDocument();
    expect(screen.getByLabelText('Difficulty')).toBeInTheDocument();
  });

  it('renders the initial board with hidden cells', () => {
    render(<MinesweeperGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    expect(
      screen.getAllByRole('gridcell', { name: /Hidden cell/ }),
    ).toHaveLength(81);
  });

  it('reveals a cell from the board', () => {
    render(
      <MinesweeperGame
        random={() => 0}
        onGameOver={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByTestId('minesweeper-cell-0-0'));

    expect(screen.getByTestId('minesweeper-cell-0-0')).not.toHaveAttribute(
      'data-cell-state',
      'hidden',
    );
  });

  it('toggles flags with right click', () => {
    render(<MinesweeperGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    const cell = screen.getByTestId('minesweeper-cell-1-1');
    fireEvent.contextMenu(cell);

    expect(cell).toHaveAttribute('data-cell-state', 'flagged');

    fireEvent.contextMenu(cell);

    expect(cell).toHaveAttribute('data-cell-state', 'hidden');
  });

  it('toggles flags with flag mode for touch play', () => {
    render(<MinesweeperGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Flag Mode' }));
    fireEvent.click(screen.getByTestId('minesweeper-cell-2-2'));

    expect(screen.getByTestId('minesweeper-cell-2-2')).toHaveAttribute(
      'data-cell-state',
      'flagged',
    );
  });

  it('restarts the board', () => {
    render(
      <MinesweeperGame
        random={() => 0}
        onGameOver={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByTestId('minesweeper-cell-0-0'));
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));

    expect(screen.getByTestId('minesweeper-cell-0-0')).toHaveAttribute(
      'data-cell-state',
      'hidden',
    );
  });
});
