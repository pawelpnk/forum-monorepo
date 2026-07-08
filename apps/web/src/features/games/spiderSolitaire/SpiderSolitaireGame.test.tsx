import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SpiderSolitaireGame } from './SpiderSolitaireGame';
import { createSpiderJokerCard } from './spiderSolitaireEngine';
import type {
  SpiderCard,
  SpiderRank,
  SpiderSolitaireState,
  SpiderSuit,
} from './spiderSolitaireEngine';

describe('SpiderSolitaireGame', () => {
  it('renders board, controls, and difficulty selector', () => {
    render(<SpiderSolitaireGame onRunEnd={vi.fn()} onScoreChange={vi.fn()} />);

    expect(
      screen.getByRole('grid', { name: 'Spider Solitaire tableau' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: 'Spider Solitaire controls' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'New Game' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restart' })).toBeInTheDocument();
    expect(undoButton(10)).toBeDisabled();
    expect(jokerButton(3)).toBeEnabled();
    expect(screen.getByLabelText('Difficulty')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Easy (1 suit)' })).toHaveValue(
      'easy',
    );
    expect(
      screen.getByRole('option', { name: 'Medium (2 suits)' }),
    ).toHaveValue('medium');
    expect(screen.getByRole('option', { name: 'Hard (4 suits)' })).toHaveValue(
      'hard',
    );
  });

  it('renders 10 tableau columns', () => {
    render(<SpiderSolitaireGame onRunEnd={vi.fn()} onScoreChange={vi.fn()} />);

    expect(screen.getAllByTestId('spider-tableau-column')).toHaveLength(10);
  });

  it('keeps mobile tableau columns in one horizontally scrollable row', () => {
    render(<SpiderSolitaireGame onRunEnd={vi.fn()} onScoreChange={vi.fn()} />);

    const scrollContainer = screen.getByTestId('spider-tableau-scroll');
    const tableau = screen.getByRole('grid', {
      name: 'Spider Solitaire tableau',
    });

    expect(scrollContainer).toHaveClass(
      'w-full',
      'min-w-0',
      'max-w-full',
      'overflow-x-auto',
      'overflow-y-hidden',
    );
    expect(tableau).toHaveClass('grid-cols-10', 'min-w-[44rem]');
    expect(tableau).not.toHaveClass('grid-cols-5');
    expect(
      screen.getByText('Swipe sideways to view all columns'),
    ).toHaveClass('lg:hidden');
  });

  it('renders face-up cards with readable rank and a single central suit', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau([
          [card(1, 'spades'), card(13, 'clubs')],
          ...emptyColumns(9),
        ])}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    const ace = screen.getByRole('button', { name: 'A ♠' });
    const king = screen.getByRole('button', { name: 'K ♣' });

    expect(ace).toHaveAttribute('data-card-layout', 'playing-card');
    expect(ace).toHaveClass('h-[5rem]', 'sm:h-[5.6rem]', 'lg:h-[5.85rem]');
    expect(ace).toHaveClass('touch-pan-x');
    expect(ace).toHaveClass('bg-white');
    expect(ace.className).not.toContain('opacity-');
    expect(ace.querySelector('[data-card-corner="primary"]')).toHaveTextContent(
      'A♠',
    );
    const centerSuits = ace.querySelectorAll('[data-card-center="suit"]');

    expect(centerSuits).toHaveLength(1);
    expect(centerSuits[0]).toHaveTextContent('♠');
    expect(centerSuits[0].className).not.toContain('opacity-');
    expect(centerSuits[0]).toHaveClass('inset-0', 'place-items-center');
    expect(
      ace.querySelector('[data-card-corner="primary"]')?.parentElement,
    ).toHaveClass('bg-white');
    expect(ace.querySelector('[data-card-corner="secondary"]')).toBeNull();
    expect(
      king.querySelector('[data-card-corner="primary"]'),
    ).toHaveTextContent('K♣');
  });

  it('uses tighter tableau spacing so columns do not read as empty lanes', () => {
    render(<SpiderSolitaireGame onRunEnd={vi.fn()} onScoreChange={vi.fn()} />);

    expect(
      screen.getByRole('grid', { name: 'Spider Solitaire tableau' }),
    ).toHaveClass('gap-1');
    expect(screen.getAllByTestId('spider-tableau-column')[0]).toHaveClass(
      'px-0.5',
    );
  });

  it('uses red styling for hearts and diamonds', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau([
          [card(12, 'hearts'), card(11, 'diamonds')],
          ...emptyColumns(9),
        ])}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Q ♥' })).toHaveClass(
      'text-rose-600',
    );
    expect(screen.getByRole('button', { name: 'J ♦' })).toHaveClass(
      'text-rose-600',
    );
  });

  it('renders clean compressed face-down card backs without SPIDER text', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau([
          [
            card(10, 'spades', false),
            card(9, 'spades', false),
            card(8, 'spades', false),
            card(7),
          ],
          ...emptyColumns(9),
        ])}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    const faceDownCards = screen.getAllByRole('button', {
      name: 'Face-down card',
    });

    expect(screen.queryByText('SPIDER')).not.toBeInTheDocument();
    expect(faceDownCards[0]).toHaveAttribute('data-card-layout', 'card-back');
    expect(
      Number(faceDownCards[1].getAttribute('data-stack-offset')),
    ).toBeLessThanOrEqual(8);
  });

  it('keeps the tableau height stable and hides tall column overflow', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau([
          Array.from({ length: 24 }, (_item, index) =>
            card(((index % 13) + 1) as SpiderRank, 'spades', index > 8),
          ),
          ...emptyColumns(9),
        ])}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('grid', { name: 'Spider Solitaire tableau' }),
    ).toHaveClass('h-[27rem]', 'lg:h-[32rem]', 'overflow-hidden');
    expect(screen.getAllByTestId('spider-tableau-column')[0]).toHaveClass(
      'h-full',
      'overflow-hidden',
    );
  });

  it('computes tighter vertical offsets for tall columns than short columns', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau([
          [card(9), card(8), card(7)],
          Array.from({ length: 18 }, (_item, index) =>
            card((13 - (index % 13) || 1) as SpiderRank),
          ),
          ...emptyColumns(8),
        ])}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    const [shortColumn, tallColumn] = screen.getAllByTestId(
      'spider-tableau-column',
    );
    const shortCards = shortColumn.querySelectorAll('[data-stack-offset]');
    const tallCards = tallColumn.querySelectorAll('[data-stack-offset]');
    const shortSecondOffset = Number(
      shortCards[1].getAttribute('data-stack-offset'),
    );
    const tallSecondOffset = Number(
      tallCards[1].getAttribute('data-stack-offset'),
    );
    const tallLastOffset = Number(
      tallCards[tallCards.length - 1].getAttribute('data-stack-offset'),
    );

    expect(tallSecondOffset).toBeLessThan(shortSecondOffset);
    expect(tallSecondOffset).toBeLessThanOrEqual(28);
    expect(tallLastOffset).toBeLessThanOrEqual(430 - 94);
  });

  it('keeps existing stock deal behavior', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau(
          Array.from({ length: 10 }, (_item, index) => [card(10 - index)]),
          Array.from({ length: 10 }, (_item, index) =>
            card(((index % 13) + 1) as SpiderRank),
          ),
        )}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Deal stock' }),
    ).toHaveTextContent('Stock: 1');

    fireEvent.click(screen.getByRole('button', { name: 'Deal stock' }));

    expect(
      screen.getByRole('button', { name: 'Deal stock' }),
    ).toHaveTextContent('Stock: 0');
  });

  it('undoes a valid card move and restores score and move count', () => {
    render(
      <SpiderSolitaireGame
        initialState={{
          ...stateWithTableau([
            [card(9)],
            [card(8), card(7)],
            ...emptyColumns(8),
          ]),
          score: 10,
        }}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '8 ♠' }));
    fireEvent.click(screen.getByRole('button', { name: '9 ♠' }));

    let columns = screen.getAllByTestId('spider-tableau-column');
    expect(ranksInColumn(columns[0])).toEqual(['9', '8', '7']);
    expect(ranksInColumn(columns[1])).toEqual([]);
    expect(screen.getByLabelText('Spider Solitaire stats')).toHaveTextContent(
      'Score9',
    );
    expect(undoButton(10)).toBeEnabled();

    fireEvent.click(undoButton(10));

    columns = screen.getAllByTestId('spider-tableau-column');
    expect(ranksInColumn(columns[0])).toEqual(['9']);
    expect(ranksInColumn(columns[1])).toEqual(['8', '7']);
    expect(screen.getByLabelText('Spider Solitaire stats')).toHaveTextContent(
      'Score10',
    );
    expect(screen.getByLabelText('Spider Solitaire stats')).toHaveTextContent(
      'Moves0',
    );
    expect(undoButton(9)).toBeDisabled();
  });

  it('undoes a stock deal and restores stock state', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau(
          Array.from({ length: 10 }, (_item, index) => [card(10 - index)]),
          Array.from({ length: 10 }, (_item, index) =>
            card(((index % 13) + 1) as SpiderRank),
          ),
        )}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Deal stock' }));

    expect(
      screen.getAllByTestId('spider-tableau-column').every(
        (column) => ranksInColumn(column).length === 2,
      ),
    ).toBe(true);
    expect(screen.getByRole('button', { name: 'Deal stock' })).toHaveTextContent(
      'Stock: 0',
    );

    fireEvent.click(undoButton(10));

    expect(
      screen.getAllByTestId('spider-tableau-column').every(
        (column) => ranksInColumn(column).length === 1,
      ),
    ).toBe(true);
    expect(screen.getByRole('button', { name: 'Deal stock' })).toHaveTextContent(
      'Stock: 1',
    );
  });

  it('keeps undo credits stable across actions and spends them only on successful undo', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau(
          Array.from({ length: 10 }, () => [card(13)]),
          Array.from({ length: 20 }, () => card(12)),
        )}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    const dealButton = screen.getByRole('button', { name: 'Deal stock' });

    fireEvent.click(dealButton);
    expect(undoButton(10)).toBeEnabled();

    fireEvent.click(dealButton);
    expect(undoButton(10)).toBeEnabled();

    fireEvent.click(undoButton(10));
    expect(undoButton(9)).toBeEnabled();

    fireEvent.click(undoButton(9));
    expect(undoButton(8)).toBeDisabled();

    fireEvent.click(undoButton(8));
    expect(undoButton(8)).toBeDisabled();
  });

  it('places Jokers manually and disables the control after three placements', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau(emptyColumns(10))}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(jokerButton(3));
    expect(
      screen.getByText('Select a tableau column for the Joker.'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Empty' })[0]);

    expect(jokerButton(2)).toBeEnabled();
    const jokerCard = screen.getByRole('button', { name: 'Joker' });
    expect(jokerCard).toHaveAttribute('data-card-kind', 'joker');
    expect(jokerCard).toHaveAttribute('data-card-layout', 'joker-card');
    expect(jokerCard).not.toHaveAttribute('data-card-rank');
    expect(jokerCard).not.toHaveAttribute('data-card-suit');

    fireEvent.click(jokerButton(2));
    fireEvent.click(screen.getAllByRole('button', { name: 'Empty' })[0]);
    expect(jokerButton(1)).toBeEnabled();

    fireEvent.click(jokerButton(1));
    fireEvent.click(screen.getAllByRole('button', { name: 'Empty' })[0]);
    expect(jokerButton(0)).toBeDisabled();
  });

  it('does not consume a Joker when placement is cancelled', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau(emptyColumns(10))}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(jokerButton(3));
    expect(jokerButton(3)).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(jokerButton(3));

    expect(jokerButton(3)).toBeEnabled();
    expect(jokerButton(3)).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('button', { name: 'Joker' })).not.toBeInTheDocument();
  });

  it('resets Joker count on new game, difficulty change, and restart', () => {
    const renderJokerGame = (key: string) => (
      <SpiderSolitaireGame
        key={key}
        initialState={stateWithTableau(emptyColumns(10))}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />
    );
    const { rerender } = render(renderJokerGame('new-game'));

    placeJokerOnFirstEmptyColumn(3);
    expect(jokerButton(2)).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'New Game' }));
    expect(jokerButton(3)).toBeEnabled();

    rerender(renderJokerGame('difficulty'));
    placeJokerOnFirstEmptyColumn(3);
    expect(jokerButton(2)).toBeEnabled();
    fireEvent.change(screen.getByLabelText('Difficulty'), {
      target: { value: 'medium' },
    });
    expect(jokerButton(3)).toBeEnabled();

    rerender(renderJokerGame('restart'));
    placeJokerOnFirstEmptyColumn(3);
    expect(jokerButton(2)).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));
    expect(jokerButton(3)).toBeEnabled();
  });

  it('moves cards onto a Joker and can undo the move', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau([
          [jokerCard()],
          [card(3), card(2), card(1)],
          ...emptyColumns(8),
        ])}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '3 ♠' }));
    fireEvent.click(screen.getByRole('button', { name: 'Joker' }));

    let columns = screen.getAllByTestId('spider-tableau-column');
    expect(cardLabelsInColumn(columns[0])).toEqual(['Joker', '3 ♠', '2 ♠', 'A ♠']);
    expect(cardLabelsInColumn(columns[1])).toEqual([]);
    expect(undoButton(10)).toBeEnabled();

    fireEvent.click(undoButton(10));

    columns = screen.getAllByTestId('spider-tableau-column');
    expect(cardLabelsInColumn(columns[0])).toEqual(['Joker']);
    expect(cardLabelsInColumn(columns[1])).toEqual(['3 ♠', '2 ♠', 'A ♠']);
    expect(undoButton(9)).toBeDisabled();
  });

  it('moves a Joker-led stack while preserving order', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau([
          [card(9)],
          [jokerCard(), card(3), card(2), card(1)],
          ...emptyColumns(8),
        ])}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Joker' }));
    fireEvent.click(screen.getByRole('button', { name: '9 ♠' }));

    let columns = screen.getAllByTestId('spider-tableau-column');
    expect(cardLabelsInColumn(columns[0])).toEqual([
      '9 ♠',
      'Joker',
      '3 ♠',
      '2 ♠',
      'A ♠',
    ]);
    expect(cardLabelsInColumn(columns[1])).toEqual([]);
    expect(undoButton(10)).toBeEnabled();

    fireEvent.click(undoButton(10));

    columns = screen.getAllByTestId('spider-tableau-column');
    expect(cardLabelsInColumn(columns[0])).toEqual(['9 ♠']);
    expect(cardLabelsInColumn(columns[1])).toEqual([
      'Joker',
      '3 ♠',
      '2 ♠',
      'A ♠',
    ]);
    expect(undoButton(9)).toBeDisabled();
  });

  it('does not let an invalid normal stack move onto a Joker', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau([
          [jokerCard()],
          [card(2), card(3), card(1)],
          ...emptyColumns(8),
        ])}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '2 ♠' }));
    fireEvent.click(screen.getByRole('button', { name: 'Joker' }));

    const columns = screen.getAllByTestId('spider-tableau-column');
    expect(cardLabelsInColumn(columns[0])).toEqual(['Joker']);
    expect(cardLabelsInColumn(columns[1])).toEqual(['2 ♠', '3 ♠', 'A ♠']);
    expect(undoButton(10)).toBeDisabled();
  });

  it('undoes Joker placement and restores the Joker count', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau(emptyColumns(10))}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    placeJokerOnFirstEmptyColumn(3);

    expect(jokerButton(2)).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Joker' })).toBeInTheDocument();
    expect(undoButton(10)).toBeEnabled();

    fireEvent.click(undoButton(10));

    expect(jokerButton(3)).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Joker' })).not.toBeInTheDocument();
    expect(undoButton(9)).toBeDisabled();
  });

  it('undoes exposed-card flips after a move', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau([
          [],
          [card(5, 'spades', false), card(4)],
          ...emptyColumns(8),
        ])}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '4 ♠' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Empty' })[0]);

    let columns = screen.getAllByTestId('spider-tableau-column');
    expect(ranksInColumn(columns[0])).toEqual(['4']);
    expect(ranksInColumn(columns[1])).toEqual(['5']);

    fireEvent.click(undoButton(10));

    columns = screen.getAllByTestId('spider-tableau-column');
    expect(ranksInColumn(columns[0])).toEqual([]);
    expect(ranksInColumn(columns[1])).toEqual(['5', '4']);
    expect(columns[1].querySelector('[aria-label="Face-down card"]')).toHaveAttribute(
      'data-card-rank',
      '5',
    );
  });

  it('undoes completed sequence removal', () => {
    render(
      <SpiderSolitaireGame
        initialState={{
          ...stateWithTableau([
            [card(13)],
            sequenceFrom(12),
            ...emptyColumns(8),
          ]),
          score: 10,
        }}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Q ♠' }));
    fireEvent.click(screen.getByRole('button', { name: 'K ♠' }));

    expect(screen.queryByRole('button', { name: 'K ♠' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Spider Solitaire stats')).toHaveTextContent(
      'Sequences1/8',
    );

    fireEvent.click(undoButton(10));

    const columns = screen.getAllByTestId('spider-tableau-column');
    expect(ranksInColumn(columns[0])).toEqual(['13']);
    expect(ranksInColumn(columns[1])).toEqual([
      '12',
      '11',
      '10',
      '9',
      '8',
      '7',
      '6',
      '5',
      '4',
      '3',
      '2',
      '1',
    ]);
    expect(screen.getByLabelText('Spider Solitaire stats')).toHaveTextContent(
      'Sequences0/8',
    );
    expect(screen.getByLabelText('Spider Solitaire stats')).toHaveTextContent(
      'Score10',
    );
  });

  it('does not add undo history for invalid moves', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau([
          [card(9)],
          [card(7)],
          ...emptyColumns(8),
        ])}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '7 ♠' }));
    fireEvent.click(screen.getByRole('button', { name: '9 ♠' }));

    expect(undoButton(10)).toBeDisabled();
    const columns = screen.getAllByTestId('spider-tableau-column');
    expect(ranksInColumn(columns[0])).toEqual(['9']);
    expect(ranksInColumn(columns[1])).toEqual(['7']);
  });

  it('keeps only the latest 10 undo states', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau(
          Array.from({ length: 10 }, () => [card(13)]),
          Array.from({ length: 120 }, () => card(1)),
        )}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    const dealButton = screen.getByRole('button', { name: 'Deal stock' });

    for (let index = 0; index < 11; index += 1) {
      fireEvent.click(dealButton);
    }

    expect(ranksInColumn(screen.getAllByTestId('spider-tableau-column')[0])).toHaveLength(
      12,
    );
    expect(undoButton(10)).toBeEnabled();

    for (let index = 0; index < 10; index += 1) {
      fireEvent.click(undoButton(10 - index));
    }

    expect(ranksInColumn(screen.getAllByTestId('spider-tableau-column')[0])).toHaveLength(
      2,
    );
    expect(screen.getByRole('button', { name: 'Deal stock' })).toHaveTextContent(
      'Stock: 11',
    );
    expect(undoButton(0)).toBeDisabled();
  });

  it('clears undo history on new game, difficulty change, and restart', () => {
    const renderUndoGame = (key: string) => (
      <SpiderSolitaireGame
        key={key}
        initialState={movableUndoState()}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />
    );
    const { rerender } = render(
      renderUndoGame('new-game'),
    );

    makeValidMove();
    expect(undoButton(10)).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'New Game' }));
    expect(undoButton(10)).toBeDisabled();

    rerender(renderUndoGame('difficulty'));
    makeValidMove();
    expect(undoButton(10)).toBeEnabled();
    fireEvent.change(screen.getByLabelText('Difficulty'), {
      target: { value: 'medium' },
    });
    expect(undoButton(10)).toBeDisabled();

    rerender(renderUndoGame('restart'));
    makeValidMove();
    expect(undoButton(10)).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));
    expect(undoButton(10)).toBeDisabled();
  });

  it('deals stock into an empty tableau column', () => {
    render(
      <SpiderSolitaireGame
        initialState={stateWithTableau(
          [
            [],
            ...Array.from({ length: 9 }, (_item, index) => [card(10 - index)]),
          ],
          Array.from({ length: 10 }, (_item, index) =>
            card(((index % 13) + 1) as SpiderRank),
          ),
        )}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    const dealButton = screen.getByRole('button', { name: 'Deal stock' });

    expect(dealButton).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Empty' })).toBeInTheDocument();

    fireEvent.click(dealButton);

    expect(
      screen.queryByRole('button', { name: 'Empty' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'A ♠' })).toBeInTheDocument();
    expect(dealButton).toHaveTextContent('Stock: 0');
  });

  it('automatically ends clear dead-end states', async () => {
    const onRunEnd = vi.fn();

    render(
      <SpiderSolitaireGame
        initialState={{
          ...stateWithTableau(Array.from({ length: 10 }, () => [card(1)])),
          score: 100,
          completedSequences: 1,
        }}
        onRunEnd={onRunEnd}
        onScoreChange={vi.fn()}
      />,
    );

    expect(screen.getByText('Run ended')).toBeInTheDocument();
    await waitFor(() => expect(onRunEnd).toHaveBeenCalledTimes(1));
    expect(onRunEnd).toHaveBeenCalledWith(
      100,
      expect.objectContaining({ run_end_reason: 'dead_end' }),
    );
  });

  it('does not automatically end while legal moves exist', () => {
    const onRunEnd = vi.fn();

    render(
      <SpiderSolitaireGame
        initialState={{
          ...stateWithTableau([
            [card(9)],
            [card(8)],
            ...Array.from({ length: 8 }, () => [card(1)]),
          ]),
          score: 100,
          completedSequences: 1,
        }}
        onRunEnd={onRunEnd}
        onScoreChange={vi.fn()}
      />,
    );

    expect(screen.queryByText('Run ended')).not.toBeInTheDocument();
    expect(onRunEnd).not.toHaveBeenCalled();
  });

  it('manually ends a run after confirmation and reports it once', async () => {
    const onRunEnd = vi.fn();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <SpiderSolitaireGame
        initialState={scoredPlayableState()}
        onRunEnd={onRunEnd}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));
    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));

    expect(confirmSpy).toHaveBeenCalledWith(
      'End this run and submit your current score?',
    );
    expect(screen.getByText('Run ended')).toBeInTheDocument();
    await waitFor(() => expect(onRunEnd).toHaveBeenCalledTimes(1));
    expect(onRunEnd).toHaveBeenCalledWith(
      100,
      expect.objectContaining({ run_end_reason: 'manual' }),
    );

    confirmSpy.mockRestore();
  });

  it('clears undo history after manually ending a run', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <SpiderSolitaireGame
        initialState={movableUndoState()}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    makeValidMove();
    expect(undoButton(10)).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));

    expect(undoButton(10)).toBeDisabled();

    confirmSpy.mockRestore();
  });

  it('undoes automatic dead-end state without submitting twice', async () => {
    const onGameReset = vi.fn();
    const onRunEnd = vi.fn();

    render(
      <SpiderSolitaireGame
        initialState={{
          ...stateWithTableau(
            Array.from({ length: 10 }, () => [card(1)]),
            Array.from({ length: 10 }, () => card(1)),
          ),
          completedSequences: 1,
          score: 100,
        }}
        onGameReset={onGameReset}
        onRunEnd={onRunEnd}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Deal stock' }));

    await waitFor(() => expect(onRunEnd).toHaveBeenCalledTimes(1));
    expect(screen.getByText('Run ended')).toBeInTheDocument();

    fireEvent.click(undoButton(10));

    expect(onGameReset).toHaveBeenCalledTimes(1);
    expect(onRunEnd).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Run ended')).not.toBeInTheDocument();
    expect(undoButton(9)).toBeDisabled();
  });

  it('disables moves and deal after a run ends', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <SpiderSolitaireGame
        initialState={scoredPlayableState()}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));

    expect(screen.getByRole('button', { name: 'Deal stock' })).toBeDisabled();
    expect(screen.getAllByRole('button', { name: 'A ♠' })[0]).toBeDisabled();

    confirmSpy.mockRestore();
  });

  it('restart resets ended state', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <SpiderSolitaireGame
        initialState={scoredPlayableState()}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
        random={() => 0}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'End Run' }));
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));

    expect(screen.queryByText('Run ended')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'End Run' })).toBeEnabled();

    confirmSpy.mockRestore();
  });

  it('restarts with level and score reset', () => {
    render(
      <SpiderSolitaireGame
        initialState={{
          ...stateWithTableau(emptyColumns(10)),
          level: 3,
          score: 1500,
        }}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
        random={() => 0}
      />,
    );

    const stats = screen.getByLabelText('Spider Solitaire stats');
    expect(stats).toHaveTextContent('Score1500');
    expect(stats).toHaveTextContent('Level3');

    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));

    expect(stats).toHaveTextContent('Score0');
    expect(stats).toHaveTextContent('Level1');
  });

  it('shows a celebration after completing a board', () => {
    render(
      <SpiderSolitaireGame
        initialState={{
          ...stateWithTableau([
            [card(13)],
            sequenceFrom(12),
            ...emptyColumns(8),
          ]),
          completedSequences: 7,
        }}
        onRunEnd={vi.fn()}
        onScoreChange={vi.fn()}
        random={() => 0}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Q ♠' }));
    fireEvent.click(screen.getByRole('button', { name: 'K ♠' }));

    expect(screen.getByTestId('spider-celebration')).toBeInTheDocument();
    expect(screen.getByLabelText('Spider Solitaire stats')).toHaveTextContent(
      'Level2',
    );
  });
});

function undoButton(count: number) {
  return screen.getByRole('button', { name: `Undo (${count})` });
}

function jokerButton(count: number) {
  return screen.getByRole('button', { name: `Joker (${count})` });
}

function placeJokerOnFirstEmptyColumn(count: number) {
  fireEvent.click(jokerButton(count));
  fireEvent.click(screen.getAllByRole('button', { name: 'Empty' })[0]);
}

function makeValidMove() {
  fireEvent.click(screen.getByRole('button', { name: '8 ♠' }));
  fireEvent.click(screen.getByRole('button', { name: '9 ♠' }));
}

function movableUndoState(): SpiderSolitaireState {
  return stateWithTableau([
    [card(9)],
    [card(8), card(7)],
    ...emptyColumns(8),
  ]);
}

function ranksInColumn(column: HTMLElement): string[] {
  return Array.from(column.querySelectorAll('[data-card-rank]')).map(
    (cardElement) => cardElement.getAttribute('data-card-rank') ?? '',
  );
}

function cardLabelsInColumn(column: HTMLElement): string[] {
  return Array.from(column.querySelectorAll('button[data-card-kind]')).map(
    (cardElement) => cardElement.getAttribute('aria-label') ?? '',
  );
}

function stateWithTableau(
  tableau: SpiderCard[][],
  stock: SpiderCard[] = [],
): SpiderSolitaireState {
  return {
    difficulty: 'easy',
    tableau,
    stock,
    score: 0,
    moves: 0,
    level: 1,
    completedSequences: 0,
    completedBoards: 0,
    status: 'ready',
    runEndReason: 'none',
    lastEvent: 'none',
  };
}

function scoredPlayableState(): SpiderSolitaireState {
  return {
    ...stateWithTableau(
      Array.from({ length: 10 }, () => [card(1)]),
      Array.from({ length: 10 }, (_item, index) =>
        card(((index % 13) + 1) as SpiderRank),
      ),
    ),
    score: 100,
    completedSequences: 1,
  };
}

function card(
  rank: number,
  suit: SpiderSuit = 'spades',
  faceUp = true,
): SpiderCard {
  return {
    id: `${suit}-${rank}-${faceUp ? 'up' : 'down'}-${Math.random()}`,
    suit,
    rank: rank as SpiderRank,
    faceUp,
  };
}

function jokerCard(): SpiderCard {
  return createSpiderJokerCard(`joker-${Math.random()}`);
}

function sequenceFrom(rank: number): SpiderCard[] {
  return Array.from({ length: rank }, (_item, index) => card(rank - index));
}

function emptyColumns(count: number): SpiderCard[][] {
  return Array.from({ length: count }, () => []);
}
