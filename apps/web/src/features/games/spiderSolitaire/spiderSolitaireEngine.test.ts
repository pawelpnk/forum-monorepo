import { describe, expect, it } from 'vitest';
import {
  addSpiderJokerToColumn,
  canDealSpiderStock,
  canMoveSpiderStack,
  canSubmitSpiderSolitaireRun,
  createInitialSpiderSolitaireState,
  createSpiderJokerCard,
  createSpiderSolitaireDeck,
  dealSpiderStock,
  endSpiderSolitaireRun,
  isCompleteSpiderSequence,
  isSpiderJokerCard,
  isSpiderSolitaireDeadEnd,
  moveSpiderStack,
} from './spiderSolitaireEngine';
import type {
  SpiderCard,
  SpiderRank,
  SpiderSolitaireState,
  SpiderSuit,
} from './spiderSolitaireEngine';

describe('spiderSolitaireEngine', () => {
  it('creates a 104-card deck for each difficulty', () => {
    expect(createSpiderSolitaireDeck('easy')).toHaveLength(104);
    expect(createSpiderSolitaireDeck('medium')).toHaveLength(104);
    expect(createSpiderSolitaireDeck('hard')).toHaveLength(104);
  });

  it('deals 10 tableau columns and keeps stock after the initial deal', () => {
    const state = createInitialSpiderSolitaireState('easy', () => 0);

    expect(state.tableau).toHaveLength(10);
    expect(state.tableau.map((column) => column.length)).toEqual([
      6, 6, 6, 6, 5, 5, 5, 5, 5, 5,
    ]);
    expect(state.stock).toHaveLength(50);
  });

  it('deals one stock card to each tableau column', () => {
    const state = stateWithTableau(
      Array.from({ length: 10 }, (_item, index) => [card(10 - index)]),
      Array.from({ length: 10 }, (_item, index) =>
        card((index + 1) as SpiderRank),
      ),
    );

    const next = dealSpiderStock(state);

    expect(next.stock).toHaveLength(0);
    expect(next.tableau.every((column) => column.length === 2)).toBe(true);
    expect(next.tableau.every((column) => column.at(-1)?.faceUp)).toBe(true);
  });

  it('deals stock when one tableau column is empty', () => {
    const state = stateWithTableau(
      [[], ...Array.from({ length: 9 }, (_item, index) => [card(10 - index)])],
      Array.from({ length: 10 }, (_item, index) =>
        card((index + 1) as SpiderRank),
      ),
    );

    expect(canDealSpiderStock(state)).toBe(true);

    const next = dealSpiderStock(state);

    expect(next.stock).toHaveLength(0);
    expect(next.tableau[0]).toHaveLength(1);
    expect(next.tableau[0][0]).toMatchObject({ rank: 1, faceUp: true });
    expect(next.tableau.slice(1).every((column) => column.length === 2)).toBe(
      true,
    );
  });

  it('deals stock when multiple tableau columns are empty', () => {
    const state = stateWithTableau(
      [
        [],
        [card(10)],
        [],
        [card(9)],
        ...Array.from({ length: 6 }, (_item, index) => [card(8 - index)]),
      ],
      Array.from({ length: 10 }, (_item, index) =>
        card((index + 1) as SpiderRank),
      ),
    );

    const next = dealSpiderStock(state);

    expect(next.stock).toHaveLength(0);
    expect(next.tableau.map((column) => column.length)).toEqual([
      1, 2, 1, 2, 2, 2, 2, 2, 2, 2,
    ]);
    expect(next.tableau.every((column) => column.at(-1)?.faceUp)).toBe(true);
  });

  it('does not deal stock when stock is empty', () => {
    const state = stateWithTableau([
      [],
      ...Array.from({ length: 9 }, (_item, index) => [card(10 - index)]),
    ]);

    expect(canDealSpiderStock(state)).toBe(false);
    expect(dealSpiderStock(state)).toBe(state);
  });

  it('does not deal stock when fewer than 10 stock cards remain', () => {
    const state = stateWithTableau(
      Array.from({ length: 10 }, (_item, index) => [card(10 - index)]),
      Array.from({ length: 9 }, (_item, index) =>
        card((index + 1) as SpiderRank),
      ),
    );

    expect(canDealSpiderStock(state)).toBe(false);
    expect(dealSpiderStock(state)).toBe(state);
  });

  it('detects automatic dead-end states with empty stock and no legal moves', () => {
    const state = stateWithTableau(
      Array.from({ length: 10 }, (_item) => [card(1)]),
    );

    expect(isSpiderSolitaireDeadEnd(state)).toBe(true);
  });

  it('does not detect game over while legal tableau moves exist', () => {
    const state = stateWithTableau([
      [card(9)],
      [card(8)],
      ...Array.from({ length: 8 }, (_item) => [card(1)]),
    ]);

    expect(isSpiderSolitaireDeadEnd(state)).toBe(false);
  });

  it('ends manually even before a scoring event', () => {
    const scoreless = stateWithTableau(
      Array.from({ length: 10 }, (_item) => [card(1)]),
    );
    const scored = { ...scoreless, score: 100, completedSequences: 1 };

    expect(endSpiderSolitaireRun(scoreless, 'manual')).toMatchObject({
      status: 'run_ended',
      runEndReason: 'manual',
    });
    expect(canSubmitSpiderSolitaireRun(scored)).toBe(true);
    expect(endSpiderSolitaireRun(scored, 'manual')).toMatchObject({
      status: 'run_ended',
      runEndReason: 'manual',
    });
  });

  it('moves a valid descending same-suit stack', () => {
    const state = stateWithTableau([
      [card(9)],
      [card(8), card(7)],
      ...emptyColumns(8),
    ]);

    expect(canMoveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0)).toBe(
      true,
    );

    const next = moveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0);

    expect(next.tableau[0].map((item) => item.rank)).toEqual([9, 8, 7]);
    expect(next.tableau[1]).toHaveLength(0);
    expect(next.moves).toBe(1);
  });

  it('rejects invalid moves', () => {
    const state = stateWithTableau([
      [card(9)],
      [card(7), card(6, 'hearts')],
      ...emptyColumns(8),
    ]);

    expect(canMoveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0)).toBe(
      false,
    );
    expect(moveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0)).toBe(
      state,
    );
  });

  it('creates Jokers without rank or suit and places them on tableau columns', () => {
    const jokerCard = createSpiderJokerCard('joker-test');
    expect(isSpiderJokerCard(jokerCard)).toBe(true);
    expect(jokerCard.rank).toBeUndefined();
    expect(jokerCard.suit).toBeUndefined();

    const state = stateWithTableau([[card(9)], ...emptyColumns(9)]);
    const next = addSpiderJokerToColumn(state, 0, 'joker-placed');

    expect(next.tableau[0].at(-1)).toMatchObject({
      id: 'joker-placed',
      kind: 'joker',
      faceUp: true,
    });
    expect(next.moves).toBe(1);
  });

  it('allows a valid normal stack to move onto a Joker', () => {
    const state = stateWithTableau([
      [joker()],
      [card(3), card(2), card(1)],
      ...emptyColumns(8),
    ]);

    expect(canMoveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0)).toBe(
      true,
    );

    const next = moveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0);
    expect(next.tableau[0].map(cardLabel)).toEqual(['Joker', '3', '2', '1']);
    expect(next.tableau[1]).toHaveLength(0);
  });

  it('does not let a Joker make an invalid normal stack movable', () => {
    const state = stateWithTableau([
      [joker()],
      [card(2), card(3), card(1)],
      ...emptyColumns(8),
    ]);

    expect(canMoveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0)).toBe(
      false,
    );
    expect(moveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0)).toBe(
      state,
    );
  });

  it('moves a Joker-led stack while preserving card order', () => {
    const state = stateWithTableau([
      [card(9)],
      [joker(), card(3), card(2), card(1)],
      ...emptyColumns(8),
    ]);

    expect(canMoveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0)).toBe(
      true,
    );

    const next = moveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0);
    expect(next.tableau[0].map(cardLabel)).toEqual([
      '9',
      'Joker',
      '3',
      '2',
      '1',
    ]);
    expect(next.tableau[1]).toHaveLength(0);
  });

  it('flips an exposed face-down card after uncovering it', () => {
    const state = stateWithTableau([
      [],
      [card(5, 'spades', false), card(4)],
      ...emptyColumns(8),
    ]);

    const next = moveSpiderStack(state, { columnIndex: 1, cardIndex: 1 }, 0);

    expect(next.tableau[1][0]).toMatchObject({
      rank: 5,
      faceUp: true,
    });
  });

  it('removes a complete King-to-Ace same-suit sequence', () => {
    const state = stateWithTableau([
      [card(13)],
      sequenceFrom(12),
      ...emptyColumns(8),
    ]);

    const next = moveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0);

    expect(next.tableau[0]).toHaveLength(0);
    expect(next.completedSequences).toBe(1);
    expect(next.score).toBe(100);
    expect(next.lastEvent).toBe('sequence_completed');
  });

  it('does not count a Joker as part of a complete sequence', () => {
    expect(
      isCompleteSpiderSequence([
        card(13),
        card(12),
        card(11),
        card(10),
        card(9),
        card(8),
        card(7),
        joker(),
        card(6),
        card(5),
        card(4),
        card(3),
        card(2),
        card(1),
      ]),
    ).toBe(false);
  });

  it('removes a real complete sequence adjacent to a Joker and leaves the Joker', () => {
    const state = stateWithTableau([
      [joker(), card(13)],
      sequenceFrom(12),
      ...emptyColumns(8),
    ]);

    const next = moveSpiderStack(state, { columnIndex: 1, cardIndex: 0 }, 0);

    expect(next.tableau[0].map(cardLabel)).toEqual(['Joker']);
    expect(next.completedSequences).toBe(1);
  });

  it('advances level, deals a fresh board, and awards board bonus after eight sequences', () => {
    const state = {
      ...stateWithTableau([[card(13)], sequenceFrom(12), ...emptyColumns(8)]),
      completedSequences: 7,
    };

    const next = moveSpiderStack(
      state,
      { columnIndex: 1, cardIndex: 0 },
      0,
      () => 0,
    );

    expect(next.level).toBe(2);
    expect(next.completedBoards).toBe(1);
    expect(next.completedSequences).toBe(0);
    expect(next.score).toBe(1100);
    expect(next.tableau).toHaveLength(10);
    expect(next.stock).toHaveLength(50);
    expect(next.lastEvent).toBe('board_completed');
  });
});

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

function joker(): SpiderCard {
  return createSpiderJokerCard(`joker-${Math.random()}`);
}

function cardLabel(card: SpiderCard): string {
  return isSpiderJokerCard(card) ? 'Joker' : String(card.rank);
}

function sequenceFrom(rank: number): SpiderCard[] {
  return Array.from({ length: rank }, (_item, index) => card(rank - index));
}

function emptyColumns(count: number): SpiderCard[][] {
  return Array.from({ length: count }, () => []);
}
