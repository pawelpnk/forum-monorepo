import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { Button } from '../../../ui/primitives/button/Button';
import { boardWithActivePiece } from '../../../utils/games/tetris/tetrisBoardView';
import {
  createInitialTetrisState,
  dropPiece,
  movePiece,
  rotatePiece,
  tickTetris,
} from '../../../utils/games/tetris/tetrisEngine';
import {
  wrapperClass,
  gameLayoutClass,
  playAreaClass,
  controlsClass,
  boardClass,
  cellClass,
  sidePanelClass,
  mobileInfoClass,
  mobileNextClass,
  mobileStatsClass,
  mobileStatusClass,
  mobileToggleLabelClass,
  mobileStatLabelClass,
  mobileStatValueClass,
  panelSectionClass,
  panelTitleClass,
  previewWrapperClass,
  previewCellClass,
  mobilePreviewCellClass,
  statsClass,
  statRowClass,
  statLabelClass,
  statValueClass,
  toggleLabelClass,
  checkboxClass,
  touchControlsClass,
  touchControlsGridClass,
  touchControlsBottomClass,
  touchSpacerClass,
  touchWideButtonClass,
  tetrisCellClassFor,
  tetrisCellKindFor,
} from '../../../styles/games/TetrisGame';
import { GameTouchControlButton } from '../GameTouchControlButton';
import { PiecePreview } from './PiecePreview';

type Props = {
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onScoreChange: (score: number) => void;
};

const INITIAL_ACTIVE_PIECE_TYPE = 'T';
const INITIAL_NEXT_PIECE_TYPE = 'O';
const TETRIS_BOARD_COLUMNS = 10;
const MIN_TICK_MS = 180;
const BASE_TICK_MS = 700;
const LEVEL_SPEED_STEP_MS = 45;

const MOVEMENT_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '];

const RESUME_LABEL = 'Resume';
const START_LABEL = 'Start';
const PAUSE_LABEL = 'Pause';
const RESTART_LABEL = 'Restart';
const DROP_LABEL = 'Drop';
const ROTATE_LABEL = 'Rotate';
const GUIDE_LABEL = 'Guide';
const LANDING_GUIDE_LABEL = 'Landing guide';

const COMPACT_GAME_STATUS_LABEL = 'Compact game status';
const TETRIS_STATS_LABEL = 'Tetris stats';
const TETRIS_BOARD_LABEL = 'Tetris board';
const TOUCH_CONTROLS_LABEL = 'Touch controls';
const TETRIS_DETAILS_LABEL = 'Tetris details';

const NEXT_LABEL = 'Next';
const SCORE_LABEL = 'Score';
const LINES_LABEL = 'Lines';
const LEVEL_LABEL = 'Level';
const STATUS_LABEL = 'Status';

const SCORE_STAT_LABEL = SCORE_LABEL;
const LINES_STAT_LABEL = `${LINES_LABEL}:`;
const LEVEL_STAT_LABEL = `${LEVEL_LABEL}:`;
const STATUS_STAT_LABEL = `${STATUS_LABEL}:`;

const MOVE_LEFT_LABEL = 'Move left';
const MOVE_RIGHT_LABEL = 'Move right';
const SOFT_DROP_LABEL = 'Soft drop';
const HARD_DROP_LABEL = 'Hard drop';
const ROTATE_PIECE_LABEL = 'Rotate piece';
const START_GAME_LABEL = 'Start game';
const RESUME_GAME_LABEL = 'Resume game';
const PAUSE_GAME_LABEL = 'Pause game';

const LEFT_ARROW_LABEL = '←';
const RIGHT_ARROW_LABEL = '→';
const DOWN_ARROW_LABEL = '↓';
const ROTATE_ARROW_LABEL = '↻';

export function TetrisGame({ onGameOver, onScoreChange }: Props) {
  const [state, setState] = useState(() =>
    createInitialTetrisState(
      INITIAL_ACTIVE_PIECE_TYPE,
      INITIAL_NEXT_PIECE_TYPE,
    ),
  );
  const [showLandingGuide, setShowLandingGuide] = useState(true);
  const reportedGameOverRef = useRef(false);

  const moveLeft = useCallback(() => {
    setState((current) =>
      current.status === 'playing' ? movePiece(current, -1, 0) : current,
    );
  }, []);

  const moveRight = useCallback(() => {
    setState((current) =>
      current.status === 'playing' ? movePiece(current, 1, 0) : current,
    );
  }, []);

  const softDrop = useCallback(() => {
    setState((current) =>
      current.status === 'playing' ? tickTetris(current) : current,
    );
  }, []);

  const rotate = useCallback(() => {
    setState((current) =>
      current.status === 'playing' ? rotatePiece(current) : current,
    );
  }, []);

  const hardDrop = useCallback(() => {
    setState((current) =>
      current.status === 'playing' ? dropPiece(current) : current,
    );
  }, []);

  const togglePause = useCallback(() => {
    setState((current) => {
      if (current.status === 'ready') return { ...current, status: 'playing' };
      if (current.status === 'playing') return { ...current, status: 'paused' };
      if (current.status === 'paused') return { ...current, status: 'playing' };

      return current;
    });
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!MOVEMENT_KEYS.includes(event.key)) return;

      event.preventDefault();

      switch (event.key) {
        case 'ArrowLeft':
          moveLeft();
          break;
        case 'ArrowRight':
          moveRight();
          break;
        case 'ArrowDown':
          softDrop();
          break;
        case 'ArrowUp':
          rotate();
          break;
        case ' ':
          hardDrop();
          break;
        default:
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hardDrop, moveLeft, moveRight, rotate, softDrop]);

  useEffect(() => {
    if (state.status !== 'playing') return undefined;

    const interval = window.setInterval(
      () => {
        setState((current) => tickTetris(current));
      },
      Math.max(MIN_TICK_MS, BASE_TICK_MS - state.level * LEVEL_SPEED_STEP_MS),
    );

    return () => window.clearInterval(interval);
  }, [state.level, state.status]);

  useEffect(() => {
    onScoreChange(state.score);

    if (state.status !== 'game_over' || reportedGameOverRef.current) return;

    reportedGameOverRef.current = true;
    onGameOver(state.score, {
      lines: state.lines,
      level: state.level,
    });
  }, [onGameOver, onScoreChange, state]);

  const visibleBoard = useMemo(
    () => boardWithActivePiece(state, { showGhost: showLandingGuide }),
    [showLandingGuide, state],
  );
  const startButtonLabel =
    state.status === 'paused' ? RESUME_LABEL : START_LABEL;
  const touchPauseAriaLabel =
    state.status === 'paused'
      ? RESUME_GAME_LABEL
      : state.status === 'ready'
        ? START_GAME_LABEL
        : PAUSE_GAME_LABEL;
  const touchPauseTitle =
    state.status === 'paused'
      ? RESUME_LABEL
      : state.status === 'ready'
        ? START_LABEL
        : PAUSE_LABEL;
  const touchPauseLabel =
    state.status === 'paused'
      ? RESUME_LABEL
      : state.status === 'ready'
        ? START_LABEL
        : PAUSE_LABEL;
  const mobileNextPieceAriaLabel = `Mobile next piece: ${state.nextPiece.type}`;
  const nextPieceAriaLabel = `Next piece: ${state.nextPiece.type}`;
  const boardStyle = {
    gridTemplateColumns: `repeat(${TETRIS_BOARD_COLUMNS}, minmax(0, 1fr))`,
  };

  function startGame() {
    setState((current) => ({ ...current, status: 'playing' }));
  }

  function pauseGame() {
    setState((current) => ({
      ...current,
      status: current.status === 'playing' ? 'paused' : current.status,
    }));
  }

  function restartGame() {
    const nextState = createInitialTetrisState(
      INITIAL_ACTIVE_PIECE_TYPE,
      INITIAL_NEXT_PIECE_TYPE,
    );
    reportedGameOverRef.current = false;
    setState(nextState);
    onScoreChange(nextState.score);
  }

  function changeLandingGuide(event: ChangeEvent<HTMLInputElement>) {
    setShowLandingGuide(event.target.checked);
  }

  return (
    <div className={wrapperClass}>
      <div className={gameLayoutClass}>
        <div className={playAreaClass}>
          <div
            className={mobileInfoClass}
            role="group"
            aria-label={COMPACT_GAME_STATUS_LABEL}
          >
            <div className={mobileNextClass}>
              <span className={panelTitleClass}>{NEXT_LABEL}</span>
              <PiecePreview
                ariaLabel={mobileNextPieceAriaLabel}
                cellClassName={mobilePreviewCellClass}
                piece={state.nextPiece}
              />
            </div>

            <dl className={mobileStatsClass} aria-label={TETRIS_STATS_LABEL}>
              <div>
                <dt className={mobileStatLabelClass}>{SCORE_STAT_LABEL}</dt>
                <dd className={mobileStatValueClass}>{state.score}</dd>
              </div>
              <div>
                <dt className={mobileStatLabelClass}>{LINES_LABEL}</dt>
                <dd className={mobileStatValueClass}>{state.lines}</dd>
              </div>
              <div>
                <dt className={mobileStatLabelClass}>{LEVEL_LABEL}</dt>
                <dd className={mobileStatValueClass}>{state.level}</dd>
              </div>
            </dl>

            <span className={mobileStatusClass}>{state.status}</span>

            <label className={mobileToggleLabelClass}>
              <input
                aria-label={LANDING_GUIDE_LABEL}
                className={checkboxClass}
                type="checkbox"
                checked={showLandingGuide}
                onChange={changeLandingGuide}
              />
              {GUIDE_LABEL}
            </label>
          </div>

          <div
            className={boardClass}
            style={boardStyle}
            role="grid"
            aria-label={TETRIS_BOARD_LABEL}
          >
            {visibleBoard.flatMap((row, y) =>
              row.map((cell, x) => {
                const cellKey = `${x}-${y}`;
                const cellClassName = joinClasses(
                  cellClass,
                  tetrisCellClassFor(cell),
                );
                const cellKind = tetrisCellKindFor(cell);

                return (
                  <div
                    key={cellKey}
                    className={cellClassName}
                    data-cell-kind={cellKind}
                    role="gridcell"
                  />
                );
              }),
            )}
          </div>

          <div
            className={touchControlsClass}
            role="group"
            aria-label={TOUCH_CONTROLS_LABEL}
          >
            <div className={touchControlsGridClass}>
              <span className={touchSpacerClass} aria-hidden="true" />
              <GameTouchControlButton
                ariaLabel={ROTATE_PIECE_LABEL}
                title={ROTATE_LABEL}
                onAction={rotate}
              >
                {ROTATE_ARROW_LABEL}
              </GameTouchControlButton>
              <span className={touchSpacerClass} aria-hidden="true" />

              <GameTouchControlButton
                ariaLabel={MOVE_LEFT_LABEL}
                title={MOVE_LEFT_LABEL}
                onAction={moveLeft}
              >
                {LEFT_ARROW_LABEL}
              </GameTouchControlButton>
              <GameTouchControlButton
                ariaLabel={SOFT_DROP_LABEL}
                title={SOFT_DROP_LABEL}
                onAction={softDrop}
              >
                {DOWN_ARROW_LABEL}
              </GameTouchControlButton>
              <GameTouchControlButton
                ariaLabel={MOVE_RIGHT_LABEL}
                title={MOVE_RIGHT_LABEL}
                onAction={moveRight}
              >
                {RIGHT_ARROW_LABEL}
              </GameTouchControlButton>
            </div>

            <div className={touchControlsBottomClass}>
              <GameTouchControlButton
                ariaLabel={HARD_DROP_LABEL}
                title={HARD_DROP_LABEL}
                className={touchWideButtonClass}
                onAction={hardDrop}
              >
                {DROP_LABEL}
              </GameTouchControlButton>
              <GameTouchControlButton
                ariaLabel={touchPauseAriaLabel}
                title={touchPauseTitle}
                className={touchWideButtonClass}
                onAction={togglePause}
              >
                {touchPauseLabel}
              </GameTouchControlButton>
            </div>
          </div>
        </div>

        <aside className={sidePanelClass} aria-label={TETRIS_DETAILS_LABEL}>
          <section className={panelSectionClass}>
            <h2 className={panelTitleClass}>{NEXT_LABEL}</h2>
            <div className={previewWrapperClass}>
              <PiecePreview
                ariaLabel={nextPieceAriaLabel}
                cellClassName={previewCellClass}
                piece={state.nextPiece}
              />
            </div>
          </section>

          <dl className={statsClass}>
            <div className={statRowClass}>
              <dt className={statLabelClass}>{STATUS_STAT_LABEL}</dt>
              <dd className={statValueClass}>{state.status}</dd>
            </div>
            <div className={statRowClass}>
              <dt className={statLabelClass}>{LINES_STAT_LABEL}</dt>
              <dd className={statValueClass}>{state.lines}</dd>
            </div>
            <div className={statRowClass}>
              <dt className={statLabelClass}>{LEVEL_STAT_LABEL}</dt>
              <dd className={statValueClass}>{state.level}</dd>
            </div>
          </dl>

          <div className={controlsClass}>
            <Button size="sm" onClick={startGame}>
              {startButtonLabel}
            </Button>
            <Button variant="secondary" size="sm" onClick={pauseGame}>
              {PAUSE_LABEL}
            </Button>
            <Button variant="secondary" size="sm" onClick={restartGame}>
              {RESTART_LABEL}
            </Button>
          </div>

          <label className={toggleLabelClass}>
            <input
              className={checkboxClass}
              type="checkbox"
              checked={showLandingGuide}
              onChange={changeLandingGuide}
            />
            {LANDING_GUIDE_LABEL}
          </label>
        </aside>
      </div>
    </div>
  );
}
