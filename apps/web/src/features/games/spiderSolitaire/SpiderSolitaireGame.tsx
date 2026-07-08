import { useEffect, useRef, useState } from 'react';
import type {
  ChangeEvent,
  DragEvent,
  MouseEvent as ReactMouseEvent,
} from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { Button } from '../../../ui/primitives/button/Button';
import {
  addSpiderJokerToColumn,
  canDealSpiderStock,
  canSubmitSpiderSolitaireRun,
  createInitialSpiderSolitaireState,
  dealSpiderStock,
  endSpiderSolitaireRun,
  isMovableSpiderStack,
  isSpiderJokerCard,
  isSpiderNormalCard,
  isSpiderSolitaireDeadEnd,
  moveSpiderStack,
  rankLabel,
  spiderSolitaireDifficulties,
  suitLabel,
} from './spiderSolitaireEngine';
import type {
  SpiderCard,
  SpiderMoveSelection,
  SpiderSolitaireDifficulty,
  SpiderSolitaireState,
} from './spiderSolitaireEngine';

type Props = {
  initialDifficulty?: SpiderSolitaireDifficulty;
  initialState?: SpiderSolitaireState;
  onDifficultyChange?: (difficulty: SpiderSolitaireDifficulty) => void;
  onGameReset?: () => void;
  onRunEnd: (score: number, metadata: Record<string, unknown>) => void;
  onScoreChange: (score: number) => void;
  random?: () => number;
};

type SpiderUndoSnapshot = {
  state: SpiderSolitaireState;
  jokerCredits: number;
};

const difficultyOptions = Object.values(spiderSolitaireDifficulties);
const celebrationMs = 1600;
const maxUndoHistory = 10;
const maxJokerCards = 3;
const columnStackHeightPx = 430;
const cardHeightPx = 94;
const relaxedFaceDownOffsetPx = 8;
const relaxedFaceUpOffsetPx = 34;
const compressedFaceDownOffsetPx = 4;
const compressedFaceUpOffsetPx = 22;
const compressionStartsAtCardCount = 8;
const fullyCompressedAtCardCount = 28;

const wrapperClass = 'min-w-0 max-w-full space-y-4';
const controlsClass =
  'grid w-full max-w-4xl grid-cols-2 gap-2 sm:grid-cols-6 [&_button]:min-w-0 [&_button]:w-full';
const settingsClass =
  'flex w-full max-w-full flex-wrap items-end gap-3 rounded-lg border border-emerald-900/20 bg-emerald-950 p-3 text-emerald-50 shadow-lg shadow-emerald-950/15 sm:max-w-3xl';
const selectWrapClass = 'min-w-40 flex-1 space-y-1';
const labelClass = 'block text-xs font-medium uppercase text-emerald-200';
const selectClass =
  'w-full rounded-lg border border-emerald-700 bg-emerald-900 px-3 py-2 text-sm font-medium text-emerald-50';
const stockButtonClass =
  'min-w-0 rounded-lg border border-amber-300 bg-amber-200 px-3 py-2 text-sm font-semibold text-amber-950 shadow-sm transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60';
const boardWrapClass =
  'relative min-w-0 max-w-full overflow-hidden rounded-xl border border-emerald-900/40 bg-emerald-800 p-1.5 shadow-xl shadow-emerald-950/20 sm:p-2';
const statsClass =
  'mb-3 grid grid-cols-2 gap-2 rounded-lg bg-emerald-950/70 p-2 text-emerald-50 sm:grid-cols-5';
const statLabelClass = 'text-[0.625rem] uppercase text-emerald-200';
const statValueClass = 'text-sm font-semibold tabular-nums text-white';
const runEndedClass =
  'mb-3 rounded-lg border border-amber-200 bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-950';
const mobileTableauHintClass =
  'mb-2 px-1 text-xs font-medium text-emerald-100/80 lg:hidden';
const tableauScrollClass =
  'w-full min-w-0 max-w-full overflow-x-auto overflow-y-hidden overscroll-x-contain pb-2 lg:overflow-x-visible lg:pb-0';
const tableauClass =
  'grid h-[27rem] min-w-[44rem] grid-cols-10 gap-1 overflow-hidden sm:h-[30rem] sm:min-w-[50rem] lg:h-[32rem] lg:min-w-0 2xl:h-[34rem]';
const columnClass =
  'relative h-full min-h-0 overflow-hidden rounded-md px-0.5 pt-2 transition data-[selected=true]:ring-2 data-[selected=true]:ring-amber-300';
const emptyColumnClass =
  'flex h-[5rem] items-center justify-center rounded-lg border border-dashed border-emerald-500/55 bg-emerald-900/25 px-1 text-xs font-medium text-emerald-200 sm:h-[5.6rem] lg:h-[5.85rem]';
const cardClass =
  'absolute left-0.5 right-0.5 flex h-[5rem] min-w-0 touch-pan-x select-none overflow-hidden rounded-lg border px-1.5 py-1.5 text-left text-xs font-bold shadow-md transition sm:h-[5.6rem] sm:px-2 sm:text-sm lg:h-[5.85rem] disabled:cursor-default';
const faceDownCardClass =
  'border-sky-950/80 bg-sky-800 text-sky-100 shadow-sky-950/25';
const faceUpCardClass =
  'border-zinc-200 bg-white text-zinc-950 shadow-zinc-950/15 hover:-translate-y-0.5';
const jokerCardClass =
  'border-fuchsia-200 bg-gradient-to-br from-fuchsia-50 via-white to-amber-50 text-fuchsia-950 shadow-fuchsia-950/15 hover:-translate-y-0.5';
const selectedCardClass = 'ring-2 ring-amber-300';
const redCardClass = 'text-rose-600';
const blackCardClass = 'text-zinc-950';
const cardFaceInnerClass = 'relative block h-full rounded-md bg-white';
const cardCornerClass =
  'relative z-10 flex w-min min-w-5 flex-col items-center gap-0 leading-[0.92] sm:min-w-6';
const cardRankClass = 'text-base font-black sm:text-lg';
const cardCornerSuitClass = 'text-sm font-extrabold sm:text-base';
const cardCenterSuitClass =
  'pointer-events-none absolute inset-0 grid place-items-center text-2xl font-black leading-none sm:text-3xl';
const jokerFaceInnerClass =
  'relative grid h-full place-items-center rounded-md bg-white text-center';
const jokerCornerClass =
  'absolute left-1 top-1 text-[0.62rem] font-black uppercase leading-none tracking-wide text-fuchsia-700 sm:text-xs';
const jokerCenterClass =
  'text-base font-black uppercase leading-none tracking-wide text-fuchsia-800 sm:text-lg';
const jokerAccentClass =
  'absolute bottom-1 right-1 h-4 w-4 rounded-full border border-amber-300 bg-amber-100 text-[0.55rem] font-black leading-4 text-amber-800 sm:h-5 sm:w-5 sm:text-[0.65rem] sm:leading-5';
const cardBackInnerClass =
  'grid h-full place-items-center rounded-md border border-sky-300/35 bg-[radial-gradient(circle_at_center,_rgba(191,219,254,0.65)_0_14%,_transparent_15%_100%),linear-gradient(135deg,_rgba(30,64,175,0.95),_rgba(12,74,110,0.95))]';
const cardBackMarkClass =
  'grid h-8 w-8 place-items-center rounded-full border border-sky-100/50 bg-sky-950/30 text-lg text-sky-100/90';
const hintClass = 'mt-3 text-xs text-emerald-100/90';
const placementHintClass = 'text-amber-100';
const celebrationClass =
  'absolute inset-0 z-10 flex items-center justify-center bg-emerald-950/35 text-center text-white backdrop-blur-[1px]';
const celebrationPanelClass =
  'rounded-xl border border-amber-200 bg-emerald-950/90 px-6 py-4 shadow-2xl shadow-emerald-950/40';
const celebrationTitleClass = 'text-xl font-bold text-amber-100';
const fireworksClass = 'mt-3 flex justify-center gap-2';
const fireworkDotClass =
  'h-2 w-2 rounded-full bg-amber-200 shadow-lg shadow-amber-200/60';

export function SpiderSolitaireGame({
  initialDifficulty = 'easy',
  initialState,
  onDifficultyChange,
  onGameReset,
  onRunEnd,
  onScoreChange,
  random = Math.random,
}: Props) {
  const [difficulty, setDifficulty] = useState<SpiderSolitaireDifficulty>(
    () => initialState?.difficulty ?? initialDifficulty,
  );
  const [state, setState] = useState(() =>
    settleSpiderSolitaireState(
      initialState ?? createInitialSpiderSolitaireState(difficulty, random),
    ),
  );
  const [stackHeightPx, setStackHeightPx] = useState(columnStackHeightPx);
  const [selected, setSelected] = useState<SpiderMoveSelection | null>(null);
  const [undoHistory, setUndoHistory] = useState<SpiderUndoSnapshot[]>([]);
  const [undoCredits, setUndoCredits] = useState(maxUndoHistory);
  const [jokerCredits, setJokerCredits] = useState(maxJokerCards);
  const [isPlacingJoker, setIsPlacingJoker] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const tableauRef = useRef<HTMLDivElement>(null);
  const jokerIdRef = useRef(0);
  const reportedRunEndRef = useRef(false);

  useEffect(() => {
    onScoreChange(state.score);
  }, [onScoreChange, state.score]);

  useEffect(() => {
    if (state.status !== 'run_ended' || reportedRunEndRef.current) return;

    reportedRunEndRef.current = true;
    if (state.runEndReason === 'manual' || canSubmitSpiderSolitaireRun(state)) {
      onRunEnd(state.score, metadataFor(state));
    }
  }, [onRunEnd, state]);

  useEffect(() => {
    if (!celebrating) return undefined;

    const timeoutId = window.setTimeout(() => {
      setCelebrating(false);
    }, celebrationMs);

    return () => window.clearTimeout(timeoutId);
  }, [celebrating]);

  useEffect(() => {
    const tableauElement = tableauRef.current;
    if (
      !tableauElement ||
      typeof window === 'undefined' ||
      !('ResizeObserver' in window)
    ) {
      return undefined;
    }

    const updateStackHeight = () => {
      const nextHeight = tableauElement.getBoundingClientRect().height;

      if (nextHeight > cardHeightPx) {
        setStackHeightPx(Math.max(cardHeightPx * 2, nextHeight - 12));
      }
    };

    updateStackHeight();

    const resizeObserver = new window.ResizeObserver(updateStackHeight);
    resizeObserver.observe(tableauElement);

    return () => resizeObserver.disconnect();
  }, []);

  function commitState(
    nextState: SpiderSolitaireState,
    undoSnapshot?: SpiderUndoSnapshot,
  ) {
    const settledState = settleSpiderSolitaireState(nextState);

    if (undoSnapshot) {
      setUndoHistory((history) =>
        [
          ...history,
          {
            state: cloneSpiderSolitaireState(undoSnapshot.state),
            jokerCredits: undoSnapshot.jokerCredits,
          },
        ].slice(-maxUndoHistory),
      );
    }
    setState(settledState);
    setSelected(null);
    onScoreChange(settledState.score);

    if (settledState.lastEvent === 'board_completed') {
      setCelebrating(true);
    }
  }

  function startNewGame(
    nextDifficulty: SpiderSolitaireDifficulty = difficulty,
  ) {
    const nextState = createInitialSpiderSolitaireState(nextDifficulty, random);

    setDifficulty(nextDifficulty);
    setSelected(null);
    setUndoHistory([]);
    setUndoCredits(maxUndoHistory);
    setJokerCredits(maxJokerCards);
    setIsPlacingJoker(false);
    setCelebrating(false);
    reportedRunEndRef.current = false;
    setState(nextState);
    onGameReset?.();
    onDifficultyChange?.(nextDifficulty);
    onScoreChange(nextState.score);
  }

  function handleDifficultyChange(event: ChangeEvent<HTMLSelectElement>) {
    startNewGame(event.target.value as SpiderSolitaireDifficulty);
  }

  function handleDealStock() {
    if (state.status === 'run_ended') return;

    const nextState = dealSpiderStock(state, random);
    if (nextState === state) return;

    commitState(nextState, currentUndoSnapshot());
  }

  function handleEndRun() {
    if (
      state.status === 'run_ended' ||
      !window.confirm('End this run and submit your current score?')
    ) {
      return;
    }

    const nextState = endSpiderSolitaireRun(state, 'manual');
    if (nextState === state) return;

    setUndoHistory([]);
    setIsPlacingJoker(false);
    commitState(nextState);
  }

  function handleUndo() {
    const previousSnapshot = undoHistory[undoHistory.length - 1];
    if (!previousSnapshot || undoCredits <= 0) return;

    const restoredState = cloneSpiderSolitaireState(previousSnapshot.state);

    setUndoHistory((history) => history.slice(0, -1));
    setUndoCredits((credits) => Math.max(0, credits - 1));
    setJokerCredits(previousSnapshot.jokerCredits);
    setIsPlacingJoker(false);
    setSelected(null);
    setCelebrating(false);

    if (state.status === 'run_ended') {
      reportedRunEndRef.current = false;
      onGameReset?.();
    }

    setState(restoredState);
    onScoreChange(restoredState.score);
  }

  function currentUndoSnapshot(): SpiderUndoSnapshot {
    return {
      state,
      jokerCredits,
    };
  }

  function handleJokerControlClick() {
    if (state.status === 'run_ended' || jokerCredits <= 0) return;

    setSelected(null);
    setIsPlacingJoker((isPlacing) => !isPlacing);
  }

  function handlePlaceJoker(columnIndex: number) {
    if (
      state.status === 'run_ended' ||
      jokerCredits <= 0 ||
      !state.tableau[columnIndex]
    ) {
      return;
    }

    jokerIdRef.current += 1;
    const nextState = addSpiderJokerToColumn(
      state,
      columnIndex,
      `joker-${jokerIdRef.current}`,
    );
    if (nextState === state) return;

    commitState(nextState, currentUndoSnapshot());
    setJokerCredits((credits) => Math.max(0, credits - 1));
    setIsPlacingJoker(false);
  }

  function handleCardClick(
    event: ReactMouseEvent<HTMLButtonElement>,
    columnIndex: number,
    cardIndex: number,
  ) {
    event.preventDefault();
    if (state.status === 'run_ended') return;

    if (isPlacingJoker) {
      handlePlaceJoker(columnIndex);
      return;
    }

    if (selected && selected.columnIndex !== columnIndex) {
      const nextState = moveSpiderStack(state, selected, columnIndex, random);
      if (nextState !== state) {
        commitState(nextState, currentUndoSnapshot());
        return;
      }
    }

    const nextSelection = { columnIndex, cardIndex };
    if (canSelectStack(nextSelection)) {
      setSelected(nextSelection);
    } else {
      setSelected(null);
    }
  }

  function handleEmptyColumnClick(columnIndex: number) {
    if (isPlacingJoker) {
      handlePlaceJoker(columnIndex);
      return;
    }

    if (state.status === 'run_ended' || !selected) return;

    const nextState = moveSpiderStack(state, selected, columnIndex, random);
    if (nextState !== state) commitState(nextState, currentUndoSnapshot());
  }

  function handleDragStart(
    event: DragEvent<HTMLButtonElement>,
    columnIndex: number,
    cardIndex: number,
  ) {
    if (state.status === 'run_ended' || isPlacingJoker) {
      event.preventDefault();
      return;
    }

    const nextSelection = { columnIndex, cardIndex };
    if (!canSelectStack(nextSelection)) {
      event.preventDefault();
      return;
    }

    setSelected(nextSelection);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', `${columnIndex}:${cardIndex}`);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>, columnIndex: number) {
    event.preventDefault();
    if (state.status === 'run_ended') return;

    const selection = selected ?? selectionFromDragData(event);
    if (!selection) return;

    const nextState = moveSpiderStack(state, selection, columnIndex, random);
    if (nextState !== state) commitState(nextState, currentUndoSnapshot());
  }

  function canSelectStack(selection: SpiderMoveSelection): boolean {
    if (state.status === 'run_ended') return false;

    const column = state.tableau[selection.columnIndex];
    if (!column) return false;

    return isMovableSpiderStack(column.slice(selection.cardIndex));
  }

  const isRunEnded = state.status === 'run_ended';
  const canEndRun = !isRunEnded;
  const canUndo = undoCredits > 0 && undoHistory.length > 0;
  const canUseJoker = !isRunEnded && jokerCredits > 0;
  const canDeal = !isRunEnded && canDealSpiderStock(state);
  const stockDeals = Math.floor(state.stock.length / 10);

  return (
    <div className={wrapperClass}>
      <div
        className={controlsClass}
        role="group"
        aria-label="Spider Solitaire controls"
      >
        <Button size="sm" onClick={() => startNewGame()}>
          New Game
        </Button>
        <Button variant="secondary" size="sm" onClick={() => startNewGame()}>
          Restart
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!canUndo}
          onClick={handleUndo}
        >
          Undo ({undoCredits})
        </Button>
        <Button
          aria-pressed={isPlacingJoker}
          variant="secondary"
          size="sm"
          disabled={!canUseJoker}
          onClick={handleJokerControlClick}
        >
          Joker ({jokerCredits})
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={!canEndRun}
          onClick={handleEndRun}
        >
          End Run
        </Button>
        <button
          aria-label="Deal stock"
          className={stockButtonClass}
          disabled={!canDeal}
          type="button"
          onClick={handleDealStock}
        >
          Stock: {stockDeals}
        </button>
      </div>

      <div className={settingsClass}>
        <div className={selectWrapClass}>
          <label className={labelClass} htmlFor="spider-solitaire-difficulty">
            Difficulty
          </label>
          <select
            className={selectClass}
            id="spider-solitaire-difficulty"
            value={difficulty}
            onChange={handleDifficultyChange}
          >
            {difficultyOptions.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label} ({option.suitCount} suit
                {option.suitCount === 1 ? '' : 's'})
              </option>
            ))}
          </select>
        </div>
        <p className={joinClasses(hintClass, isPlacingJoker && placementHintClass)}>
          {isPlacingJoker
            ? 'Select a tableau column for the Joker.'
            : 'Drag a same-suit descending stack, or tap a stack and then tap a target column.'}
        </p>
      </div>

      <div className={boardWrapClass}>
        {celebrating && (
          <div
            className={celebrationClass}
            data-testid="spider-celebration"
            role="status"
          >
            <div className={celebrationPanelClass}>
              <div className={celebrationTitleClass}>Board complete</div>
              <div className={fireworksClass} aria-hidden="true">
                {Array.from({ length: 9 }, (_item, index) => (
                  <span key={index} className={fireworkDotClass} />
                ))}
              </div>
            </div>
          </div>
        )}

        <dl className={statsClass} aria-label="Spider Solitaire stats">
          <div>
            <dt className={statLabelClass}>Score</dt>
            <dd className={statValueClass}>{state.score}</dd>
          </div>
          <div>
            <dt className={statLabelClass}>Level</dt>
            <dd className={statValueClass}>{state.level}</dd>
          </div>
          <div>
            <dt className={statLabelClass}>Moves</dt>
            <dd className={statValueClass}>{state.moves}</dd>
          </div>
          <div>
            <dt className={statLabelClass}>Sequences</dt>
            <dd className={statValueClass}>{state.completedSequences}/8</dd>
          </div>
          <div>
            <dt className={statLabelClass}>Boards</dt>
            <dd className={statValueClass}>{state.completedBoards}</dd>
          </div>
        </dl>

        {isRunEnded && (
          <div className={runEndedClass} role="status">
            Run ended
          </div>
        )}

        <p className={mobileTableauHintClass}>Swipe sideways to view all columns</p>

        <div className={tableauScrollClass} data-testid="spider-tableau-scroll">
          <div
            ref={tableauRef}
            className={tableauClass}
            role="grid"
            aria-label="Spider Solitaire tableau"
          >
            {state.tableau.map((column, columnIndex) => (
              <div
                key={columnIndex}
                className={columnClass}
                data-selected={selected?.columnIndex === columnIndex}
                data-joker-target={isPlacingJoker}
                data-testid="spider-tableau-column"
                role="gridcell"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => handleDrop(event, columnIndex)}
              >
                {column.length === 0 ? (
                  <button
                    className={emptyColumnClass}
                    disabled={isRunEnded}
                    type="button"
                    onClick={() => handleEmptyColumnClick(columnIndex)}
                  >
                    Empty
                  </button>
                ) : (
                  (() => {
                    const offsets = stackOffsetsForColumn(column, stackHeightPx);

                    return column.map((card, cardIndex) => (
                      <SpiderCardButton
                        key={card.id}
                        card={card}
                        cardIndex={cardIndex}
                        columnIndex={columnIndex}
                        offset={offsets[cardIndex]}
                        disabled={isRunEnded}
                        selected={
                          selected?.columnIndex === columnIndex &&
                          selected.cardIndex === cardIndex
                        }
                        draggable={
                          !isPlacingJoker &&
                          canSelectStack({ columnIndex, cardIndex })
                        }
                        onClick={handleCardClick}
                        onDragStart={handleDragStart}
                      />
                    ));
                  })()
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

type SpiderCardButtonProps = {
  card: SpiderCard;
  cardIndex: number;
  columnIndex: number;
  disabled: boolean;
  draggable: boolean;
  offset: number;
  selected: boolean;
  onClick: (
    event: ReactMouseEvent<HTMLButtonElement>,
    columnIndex: number,
    cardIndex: number,
  ) => void;
  onDragStart: (
    event: DragEvent<HTMLButtonElement>,
    columnIndex: number,
    cardIndex: number,
  ) => void;
};

function SpiderCardButton({
  card,
  cardIndex,
  columnIndex,
  disabled,
  draggable,
  offset,
  selected,
  onClick,
  onDragStart,
}: SpiderCardButtonProps) {
  const isJoker = isSpiderJokerCard(card);
  const isNormalCard = isSpiderNormalCard(card);
  const isNormalFaceUpCard = card.faceUp && isNormalCard;
  const suitClass =
    isNormalFaceUpCard && isRedSuit(card.suit) ? redCardClass : blackCardClass;
  const label = isJoker
    ? 'Joker'
    : isNormalFaceUpCard
      ? `${rankLabel(card.rank)} ${suitLabel(card.suit)}`
      : 'Face-down card';

  return (
    <button
      aria-label={label}
      className={joinClasses(
        cardClass,
        isJoker ? jokerCardClass : card.faceUp ? faceUpCardClass : faceDownCardClass,
        isNormalFaceUpCard && suitClass,
        selected && selectedCardClass,
      )}
      data-card-kind={isJoker ? 'joker' : 'normal'}
      data-card-rank={isNormalCard ? card.rank : undefined}
      data-card-suit={isNormalCard ? card.suit : undefined}
      data-card-layout={
        isJoker ? 'joker-card' : card.faceUp ? 'playing-card' : 'card-back'
      }
      data-stack-offset={offset}
      disabled={disabled}
      draggable={!disabled && card.faceUp && draggable}
      style={{ top: `${offset}px`, zIndex: cardIndex + 1 }}
      type="button"
      onClick={(event) => onClick(event, columnIndex, cardIndex)}
      onDragStart={(event) => onDragStart(event, columnIndex, cardIndex)}
    >
      {isJoker ? (
        <span className={jokerFaceInnerClass}>
          <span className={jokerCornerClass}>Joker</span>
          <span className={jokerCenterClass}>JOKER</span>
          <span className={jokerAccentClass} aria-hidden="true">
            J
          </span>
        </span>
      ) : isNormalFaceUpCard ? (
        <span className={cardFaceInnerClass}>
          <span className={cardCornerClass} data-card-corner="primary">
            <span className={cardRankClass}>{rankLabel(card.rank)}</span>
            <span className={cardCornerSuitClass}>{suitLabel(card.suit)}</span>
          </span>
          <span
            aria-hidden="true"
            className={cardCenterSuitClass}
            data-card-center="suit"
          >
            {suitLabel(card.suit)}
          </span>
        </span>
      ) : (
        <span className={cardBackInnerClass} aria-hidden="true">
          <span className={cardBackMarkClass}>♠</span>
        </span>
      )}
    </button>
  );
}

function stackOffsetsForColumn(
  column: SpiderCard[],
  maxStackHeight = columnStackHeightPx,
): number[] {
  if (column.length === 0) return [];

  const compressionPressure = compressionPressureForColumn(
    column,
    maxStackHeight,
  );
  const preferredSteps = stackStepsForColumn(
    column,
    offsetBetween(
      relaxedFaceDownOffsetPx,
      compressedFaceDownOffsetPx,
      compressionPressure,
    ),
    offsetBetween(
      relaxedFaceUpOffsetPx,
      compressedFaceUpOffsetPx,
      compressionPressure,
    ),
  );
  const minimumSteps = stackStepsForColumn(
    column,
    compressedFaceDownOffsetPx,
    compressedFaceUpOffsetPx,
  );
  const availableStepHeight = Math.max(0, maxStackHeight - cardHeightPx);
  const preferredTotal = sum(preferredSteps);

  if (preferredTotal <= availableStepHeight) {
    return clampOffsets(cumulativeOffsets(preferredSteps), availableStepHeight);
  }

  const minimumTotal = sum(minimumSteps);
  if (minimumTotal >= availableStepHeight) {
    const scale = availableStepHeight / minimumTotal;

    return clampOffsets(
      cumulativeOffsets(minimumSteps.map((step) => step * scale)),
      availableStepHeight,
    );
  }

  const shrinkRatio =
    (preferredTotal - availableStepHeight) / (preferredTotal - minimumTotal);
  const compressedSteps = preferredSteps.map((step, index) => {
    const minimumStep = minimumSteps[index];

    return step - (step - minimumStep) * shrinkRatio;
  });

  return clampOffsets(cumulativeOffsets(compressedSteps), availableStepHeight);
}

function compressionPressureForColumn(
  column: SpiderCard[],
  maxStackHeight: number,
): number {
  const availableStepHeight = Math.max(0, maxStackHeight - cardHeightPx);
  const relaxedTotal = sum(
    stackStepsForColumn(column, relaxedFaceDownOffsetPx, relaxedFaceUpOffsetPx),
  );
  const lengthPressure = clamp(
    (column.length - compressionStartsAtCardCount) /
      (fullyCompressedAtCardCount - compressionStartsAtCardCount),
    0,
    1,
  );
  const overflowPressure =
    relaxedTotal > availableStepHeight && relaxedTotal > 0
      ? clamp((relaxedTotal - availableStepHeight) / relaxedTotal, 0, 1)
      : 0;

  return Math.max(lengthPressure, overflowPressure);
}

function offsetBetween(
  relaxedOffset: number,
  compressedOffset: number,
  pressure: number,
): number {
  return relaxedOffset - (relaxedOffset - compressedOffset) * pressure;
}

function selectionFromDragData(
  event: DragEvent<HTMLDivElement>,
): SpiderMoveSelection | null {
  const [columnIndex, cardIndex] = event.dataTransfer
    .getData('text/plain')
    .split(':')
    .map((value) => Number(value));

  if (!Number.isInteger(columnIndex) || !Number.isInteger(cardIndex)) {
    return null;
  }

  return { columnIndex, cardIndex };
}

function isRedSuit(suit: SpiderCard['suit']): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

function stackStepsForColumn(
  column: SpiderCard[],
  faceDownStep: number,
  faceUpStep: number,
): number[] {
  return column
    .slice(0, -1)
    .map((card) => (card.faceUp ? faceUpStep : faceDownStep));
}

function cumulativeOffsets(steps: number[]): number[] {
  const offsets = [0];

  steps.forEach((step) => {
    offsets.push(Math.round((offsets[offsets.length - 1] + step) * 100) / 100);
  });

  return offsets;
}

function clampOffsets(offsets: number[], maxOffset: number): number[] {
  return offsets.map((offset) => Math.min(offset, maxOffset));
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function settleSpiderSolitaireState(
  state: SpiderSolitaireState,
): SpiderSolitaireState {
  if (!isSpiderSolitaireDeadEnd(state)) return state;

  return endSpiderSolitaireRun(state, 'dead_end');
}

function cloneSpiderSolitaireState(
  state: SpiderSolitaireState,
): SpiderSolitaireState {
  return {
    ...state,
    stock: state.stock.map((card) => ({ ...card })),
    tableau: state.tableau.map((column) =>
      column.map((card) => ({ ...card })),
    ),
  };
}

function metadataFor(state: SpiderSolitaireState): Record<string, unknown> {
  return {
    difficulty: state.difficulty,
    run_end_reason: state.runEndReason,
    level: state.level,
    moves: state.moves,
    completed_boards: state.completedBoards,
    completed_sequences: state.completedBoards * 8 + state.completedSequences,
    stock_remaining: state.stock.length,
  };
}
