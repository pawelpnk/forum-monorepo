import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BreakoutGame } from './BreakoutGame';
import { DxBallGame } from './DxBallGame';
import { breakoutConfig } from './brickBreakerConfigs';
import { createInitialBrickBreakerState } from './brickBreakerEngine';
import type { BrickBreakerPowerUp } from './brickBreakerEngine';

const games = [
  ['Breakout', BreakoutGame],
  ['DX-Ball', DxBallGame],
] as const;

describe('BrickBreakerGame', () => {
  it.each(games)('renders %s board and controls', (title, Game) => {
    render(<Game onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    expect(
      screen.getByRole('img', { name: `${title} board` }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: `${title} controls` }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restart' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'End Run' })).toBeInTheDocument();
  });

  it.each(games)(
    'keeps %s desktop action controls in one row',
    (title, Game) => {
      render(<Game onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

      const controls = screen.getByRole('group', { name: `${title} controls` });

      expect(controls).toHaveClass('grid', 'grid-cols-4', 'gap-1');
      expect(controls.className).toContain('[&_button]:w-full');
      expect(controls).not.toHaveClass('flex-wrap');
    },
  );

  it.each(games)(
    'renders readable %s mobile movement controls',
    (title, Game) => {
      render(<Game onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

      const touchControls = screen.getByRole('group', {
        name: `${title} touch controls`,
      });

      expect(touchControls).toHaveClass('grid', 'grid-cols-2', 'lg:hidden');
      expect(screen.getByRole('button', { name: 'Move left' })).toHaveClass(
        'touch-none',
      );
      expect(screen.getByRole('button', { name: 'Move right' })).toHaveClass(
        'touch-none',
      );
    },
  );

  it.each(games)('stacks %s details until wide desktop', (title, Game) => {
    render(<Game onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    const details = screen.getByLabelText(`${title} details`);

    expect(details).toHaveClass('hidden', 'min-[1700px]:block');
    expect(details).not.toHaveClass('xl:block');
    expect(details).not.toHaveClass('lg:block');
  });

  it.each(games)('lets the %s board use wider desktop space', (title, Game) => {
    render(<Game onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    const boardFrame = screen.getByRole('img', {
      name: `${title} board`,
    }).parentElement;

    expect(boardFrame).toHaveClass('max-w-5xl', 'xl:max-w-none');
  });

  it.each(games)('can start and restart %s', (title, Game) => {
    const onScoreChange = vi.fn();

    render(<Game onGameOver={vi.fn()} onScoreChange={onScoreChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getAllByText('playing').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));
    expect(screen.getAllByText('ready').length).toBeGreaterThan(0);
    expect(onScoreChange).toHaveBeenCalledWith(0);
  });

  it.each(games)(
    'can end %s manually and report it once',
    async (_title, Game) => {
      const onGameOver = vi.fn();
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

      render(<Game onGameOver={onGameOver} onScoreChange={vi.fn()} />);

      fireEvent.click(screen.getByRole('button', { name: 'End Run' }));
      fireEvent.click(screen.getByRole('button', { name: 'End Run' }));

      await waitFor(() => expect(onGameOver).toHaveBeenCalledTimes(1));
      expect(onGameOver).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ run_end_reason: 'manual' }),
      );
      confirmSpy.mockRestore();
    },
  );

  it('tracks desktop keyboard movement state and stops on release', () => {
    const { container } = render(
      <BreakoutGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />,
    );
    const paddle = () =>
      container.querySelector('[data-testid="breakout-paddle"]');

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(paddle()).toHaveAttribute('data-paddle-direction', '-1');

    fireEvent.keyUp(window, { key: 'ArrowLeft' });
    expect(paddle()).toHaveAttribute('data-paddle-direction', '0');

    fireEvent.keyDown(window, { key: 'd' });
    expect(paddle()).toHaveAttribute('data-paddle-direction', '1');

    fireEvent.blur(window);
    expect(paddle()).toHaveAttribute('data-paddle-direction', '0');
  });

  it('tracks touch movement state and stops on pointer release', () => {
    const { container } = render(
      <BreakoutGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />,
    );
    const paddle = () =>
      container.querySelector('[data-testid="breakout-paddle"]');
    const moveRight = screen.getByRole('button', { name: 'Move right' });

    fireEvent.pointerDown(moveRight);
    expect(paddle()).toHaveAttribute('data-paddle-direction', '1');

    fireEvent.pointerLeave(moveRight);
    expect(paddle()).toHaveAttribute('data-paddle-direction', '0');
  });

  it('renders a falling power-up', () => {
    const state = createInitialBrickBreakerState(breakoutConfig);
    const powerUp: BrickBreakerPowerUp = {
      id: 'slow',
      type: 'slow_ball',
      x: 120,
      y: 120,
      width: breakoutConfig.powerUpWidth,
      height: breakoutConfig.powerUpHeight,
      vy: breakoutConfig.powerUpDropSpeed,
    };

    const { container } = render(
      <BreakoutGame
        initialState={{ ...state, powerUps: [powerUp] }}
        onGameOver={vi.fn()}
        onScoreChange={vi.fn()}
      />,
    );

    expect(
      container.querySelector('[data-power-up-type="slow_ball"]'),
    ).toBeInTheDocument();
  });
});
