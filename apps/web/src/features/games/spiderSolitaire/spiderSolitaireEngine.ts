export type SpiderSolitaireDifficulty = 'easy' | 'medium' | 'hard';

export type SpiderSolitaireStatus = 'ready' | 'playing' | 'run_ended';

export type SpiderSolitaireRunEndReason = 'none' | 'manual' | 'dead_end';

export type SpiderSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type SpiderRank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export type SpiderCard = {
  id: string;
  kind?: 'normal' | 'joker';
  suit?: SpiderSuit;
  rank?: SpiderRank;
  faceUp: boolean;
};

export type SpiderMoveSelection = {
  columnIndex: number;
  cardIndex: number;
};

export type SpiderSolitaireDifficultyConfig = {
  key: SpiderSolitaireDifficulty;
  label: string;
  suitCount: 1 | 2 | 4;
};

export type SpiderSolitaireState = {
  difficulty: SpiderSolitaireDifficulty;
  tableau: SpiderCard[][];
  stock: SpiderCard[];
  score: number;
  moves: number;
  level: number;
  completedSequences: number;
  completedBoards: number;
  status: SpiderSolitaireStatus;
  runEndReason: SpiderSolitaireRunEndReason;
  lastEvent: 'none' | 'sequence_completed' | 'board_completed';
};

type FreshBoard = Pick<
  SpiderSolitaireState,
  'tableau' | 'stock' | 'completedSequences' | 'lastEvent'
>;

const tableauColumnCount = 10;
const cardsPerStockDeal = 10;
const completedSequenceScore = 100;
const initialDealCounts = [6, 6, 6, 6, 5, 5, 5, 5, 5, 5];
const suitsByDifficulty: Record<SpiderSolitaireDifficulty, SpiderSuit[]> = {
  easy: ['spades'],
  medium: ['spades', 'hearts'],
  hard: ['spades', 'hearts', 'diamonds', 'clubs'],
};

export const spiderSolitaireDifficulties: Record<
  SpiderSolitaireDifficulty,
  SpiderSolitaireDifficultyConfig
> = {
  easy: {
    key: 'easy',
    label: 'Easy',
    suitCount: 1,
  },
  medium: {
    key: 'medium',
    label: 'Medium',
    suitCount: 2,
  },
  hard: {
    key: 'hard',
    label: 'Hard',
    suitCount: 4,
  },
};

export function createInitialSpiderSolitaireState(
  difficulty: SpiderSolitaireDifficulty = 'easy',
  random: () => number = Math.random,
): SpiderSolitaireState {
  const board = createFreshSpiderBoard(difficulty, random);

  return {
    difficulty,
    ...board,
    score: 0,
    moves: 0,
    level: 1,
    completedBoards: 0,
    status: 'ready',
    runEndReason: 'none',
  };
}

export function createSpiderSolitaireDeck(
  difficulty: SpiderSolitaireDifficulty,
): SpiderCard[] {
  const suits = suitsByDifficulty[difficulty];
  const copiesPerSuit = 104 / (suits.length * 13);
  const deck: SpiderCard[] = [];

  suits.forEach((suit) => {
    for (let copy = 0; copy < copiesPerSuit; copy += 1) {
      for (let rank = 1; rank <= 13; rank += 1) {
        deck.push({
          id: `${difficulty}-${suit}-${copy}-${rank}`,
          suit,
          rank: rank as SpiderRank,
          faceUp: false,
        });
      }
    }
  });

  return deck;
}

export function createSpiderJokerCard(id: string): SpiderCard {
  return {
    id,
    kind: 'joker',
    faceUp: true,
  };
}

export function isSpiderJokerCard(
  card: SpiderCard,
): card is SpiderCard & { kind: 'joker' } {
  return card.kind === 'joker';
}

export function isSpiderNormalCard(
  card: SpiderCard,
): card is SpiderCard & { rank: SpiderRank; suit: SpiderSuit } {
  return (
    !isSpiderJokerCard(card) &&
    card.rank !== undefined &&
    card.suit !== undefined
  );
}

export function canDealSpiderStock(state: SpiderSolitaireState): boolean {
  return (
    state.status !== 'run_ended' && state.stock.length >= cardsPerStockDeal
  );
}

export function dealSpiderStock(
  state: SpiderSolitaireState,
  random: () => number = Math.random,
): SpiderSolitaireState {
  if (!canDealSpiderStock(state)) return state;

  const stock = cloneCards(state.stock);
  const tableau = cloneTableau(state.tableau);

  for (
    let columnIndex = 0;
    columnIndex < tableauColumnCount;
    columnIndex += 1
  ) {
    const card = stock.shift();
    if (!card) return state;

    tableau[columnIndex].push({ ...card, faceUp: true });
  }

  return resolveCompletedSequences(
    {
      ...state,
      tableau,
      stock,
      status: 'playing',
      runEndReason: 'none',
      lastEvent: 'none',
    },
    random,
  );
}

export function addSpiderJokerToColumn(
  state: SpiderSolitaireState,
  columnIndex: number,
  jokerId: string,
): SpiderSolitaireState {
  if (state.status === 'run_ended') return state;

  const targetColumn = state.tableau[columnIndex];
  if (!targetColumn) return state;

  const tableau = cloneTableau(state.tableau);
  tableau[columnIndex].push(createSpiderJokerCard(jokerId));

  return {
    ...state,
    tableau,
    score: Math.max(0, state.score - 1),
    moves: state.moves + 1,
    status: 'playing',
    runEndReason: 'none',
    lastEvent: 'none',
  };
}

export function canMoveSpiderStack(
  state: SpiderSolitaireState,
  from: SpiderMoveSelection,
  toColumnIndex: number,
): boolean {
  if (state.status === 'run_ended') return false;
  if (from.columnIndex === toColumnIndex) return false;

  const sourceColumn = state.tableau[from.columnIndex];
  const targetColumn = state.tableau[toColumnIndex];
  if (!sourceColumn || !targetColumn) return false;

  const stack = sourceColumn.slice(from.cardIndex);
  if (!isMovableSpiderStack(stack)) return false;
  if (targetColumn.length === 0) return true;

  const targetCard = targetColumn[targetColumn.length - 1];
  if (!targetCard.faceUp) return false;

  const stackLeadCard = stack[0];
  if (!stackLeadCard) return false;

  if (isSpiderJokerCard(stackLeadCard) || isSpiderJokerCard(targetCard)) {
    return true;
  }

  if (!isSpiderNormalCard(stackLeadCard) || !isSpiderNormalCard(targetCard)) {
    return false;
  }

  return targetCard.rank === stackLeadCard.rank + 1;
}

export function moveSpiderStack(
  state: SpiderSolitaireState,
  from: SpiderMoveSelection,
  toColumnIndex: number,
  random: () => number = Math.random,
): SpiderSolitaireState {
  if (!canMoveSpiderStack(state, from, toColumnIndex)) return state;

  const tableau = cloneTableau(state.tableau);
  const stack = tableau[from.columnIndex].splice(from.cardIndex);
  tableau[toColumnIndex].push(...stack);
  flipExposedCard(tableau[from.columnIndex]);

  return resolveCompletedSequences(
    {
      ...state,
      tableau,
      score: Math.max(0, state.score - 1),
      moves: state.moves + 1,
      status: 'playing',
      runEndReason: 'none',
      lastEvent: 'none',
    },
    random,
  );
}

export function endSpiderSolitaireRun(
  state: SpiderSolitaireState,
  reason: Exclude<SpiderSolitaireRunEndReason, 'none'> = 'manual',
): SpiderSolitaireState {
  if (state.status === 'run_ended') return state;

  return {
    ...state,
    status: 'run_ended',
    runEndReason: reason,
    lastEvent: 'none',
  };
}

export function canSubmitSpiderSolitaireRun(
  state: SpiderSolitaireState,
): boolean {
  return (
    state.score > 0 || state.completedSequences > 0 || state.completedBoards > 0
  );
}

export function hasLegalSpiderTableauMove(
  state: SpiderSolitaireState,
): boolean {
  if (state.status === 'run_ended') return false;

  for (
    let columnIndex = 0;
    columnIndex < state.tableau.length;
    columnIndex += 1
  ) {
    const column = state.tableau[columnIndex];

    for (let cardIndex = 0; cardIndex < column.length; cardIndex += 1) {
      if (!isMovableSpiderStack(column.slice(cardIndex))) continue;

      for (
        let targetColumnIndex = 0;
        targetColumnIndex < state.tableau.length;
        targetColumnIndex += 1
      ) {
        if (
          canMoveSpiderStack(
            state,
            { columnIndex, cardIndex },
            targetColumnIndex,
          )
        ) {
          return true;
        }
      }
    }
  }

  return false;
}

export function isSpiderSolitaireBoardComplete(
  state: SpiderSolitaireState,
): boolean {
  return (
    state.stock.length === 0 &&
    state.tableau.every((column) => column.length === 0)
  );
}

export function isSpiderSolitaireDeadEnd(state: SpiderSolitaireState): boolean {
  return (
    state.status !== 'run_ended' &&
    state.stock.length === 0 &&
    !isSpiderSolitaireBoardComplete(state) &&
    !hasLegalSpiderTableauMove(state)
  );
}

export function isMovableSpiderStack(cards: SpiderCard[]): boolean {
  if (cards.length === 0) return false;
  if (cards.some((card) => !card.faceUp)) return false;

  const leadCard = cards[0];
  if (!leadCard) return false;
  if (isSpiderJokerCard(leadCard)) return true;
  if (cards.some(isSpiderJokerCard)) return false;
  if (cards.some((card) => !isSpiderNormalCard(card))) return false;

  return cards.every((card, index) => {
    if (index === cards.length - 1) return true;

    const next = cards[index + 1];
    if (!next || !isSpiderNormalCard(card) || !isSpiderNormalCard(next)) {
      return false;
    }

    return card.suit === next.suit && card.rank === next.rank + 1;
  });
}

export function isCompleteSpiderSequence(cards: SpiderCard[]): boolean {
  if (cards.length !== 13 || !isMovableSpiderStack(cards)) return false;
  if (cards.some((card) => !isSpiderNormalCard(card))) return false;

  const firstCard = cards[0];
  const lastCard = cards[12];
  if (!firstCard || !lastCard) return false;
  if (!isSpiderNormalCard(firstCard) || !isSpiderNormalCard(lastCard)) {
    return false;
  }

  return firstCard.rank === 13 && lastCard.rank === 1;
}

export function rankLabel(rank: SpiderRank): string {
  if (rank === 1) return 'A';
  if (rank === 11) return 'J';
  if (rank === 12) return 'Q';
  if (rank === 13) return 'K';

  return String(rank);
}

export function suitLabel(suit: SpiderSuit): string {
  if (suit === 'spades') return '♠';
  if (suit === 'hearts') return '♥';
  if (suit === 'diamonds') return '♦';

  return '♣';
}

function createFreshSpiderBoard(
  difficulty: SpiderSolitaireDifficulty,
  random: () => number,
): FreshBoard {
  const deck = shuffleCards(createSpiderSolitaireDeck(difficulty), random);
  const tableau = Array.from(
    { length: tableauColumnCount },
    () => [] as SpiderCard[],
  );

  initialDealCounts.forEach((count, columnIndex) => {
    for (let cardIndex = 0; cardIndex < count; cardIndex += 1) {
      const card = deck.shift();
      if (!card) continue;

      tableau[columnIndex].push({
        ...card,
        faceUp: cardIndex === count - 1,
      });
    }
  });

  return {
    tableau,
    stock: deck.map((card) => ({ ...card, faceUp: false })),
    completedSequences: 0,
    lastEvent: 'none',
  };
}

function resolveCompletedSequences(
  state: SpiderSolitaireState,
  random: () => number,
): SpiderSolitaireState {
  let nextState = state;
  let completedThisMove = 0;
  let sequenceRemoved = false;

  do {
    sequenceRemoved = false;
    const tableau = cloneTableau(nextState.tableau);

    for (let columnIndex = 0; columnIndex < tableau.length; columnIndex += 1) {
      const column = tableau[columnIndex];
      const sequence = column.slice(-13);

      if (!isCompleteSpiderSequence(sequence)) continue;

      column.splice(column.length - 13, 13);
      flipExposedCard(column);
      completedThisMove += 1;
      sequenceRemoved = true;
      break;
    }

    if (sequenceRemoved) {
      nextState = {
        ...nextState,
        tableau,
      };
    }
  } while (sequenceRemoved);

  if (completedThisMove === 0) return nextState;

  const completedSequences = nextState.completedSequences + completedThisMove;
  const score = nextState.score + completedThisMove * completedSequenceScore;

  if (completedSequences >= 8) {
    const nextLevel = nextState.level + 1;
    const freshBoard = createFreshSpiderBoard(nextState.difficulty, random);

    return {
      ...nextState,
      ...freshBoard,
      level: nextLevel,
      completedBoards: nextState.completedBoards + 1,
      score: score + 1000 * nextState.level,
      status: 'playing',
      runEndReason: 'none',
      lastEvent: 'board_completed',
    };
  }

  return {
    ...nextState,
    completedSequences,
    score,
    status: 'playing',
    runEndReason: 'none',
    lastEvent: 'sequence_completed',
  };
}

function flipExposedCard(column: SpiderCard[]) {
  const exposedCard = column[column.length - 1];
  if (exposedCard && !exposedCard.faceUp) {
    exposedCard.faceUp = true;
  }
}

function shuffleCards(cards: SpiderCard[], random: () => number): SpiderCard[] {
  const shuffled = cloneCards(cards);

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

function cloneCards(cards: SpiderCard[]): SpiderCard[] {
  return cards.map((card) => ({ ...card }));
}

function cloneTableau(tableau: SpiderCard[][]): SpiderCard[][] {
  return tableau.map((column) => cloneCards(column));
}
