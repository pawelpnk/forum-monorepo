import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DinoRunnerGame } from './DinoRunnerGame';
import { effectiveDinoThemeForMode } from './dinoRunnerEngine';

describe('DinoRunnerGame', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('renders the board and run controls', () => {
    render(<DinoRunnerGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    expect(
      screen.getByRole('application', { name: 'Dino Runner board' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: 'Dino Runner controls' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restart' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'End Run' })).toBeInTheDocument();
  });

  it('renders the background theme selector options', () => {
    render(<DinoRunnerGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    expect(
      screen.getByRole('combobox', { name: 'Background mode' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Mixed' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Day' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Night' })).toBeInTheDocument();
  });

  it('keeps Mixed tied to the automatic day/night theme', () => {
    expect(effectiveDinoThemeForMode('mixed', 'day')).toBe('day');
    expect(effectiveDinoThemeForMode('mixed', 'night')).toBe('night');
  });

  it('forces day and night visual themes without changing run state', async () => {
    const user = userEvent.setup();

    render(<DinoRunnerGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    const board = screen.getByRole('application', {
      name: 'Dino Runner board',
    });
    const selector = screen.getByRole('combobox', {
      name: 'Background mode',
    });

    await user.click(screen.getByRole('button', { name: 'Start' }));
    await user.selectOptions(selector, 'night');

    expect(board).toHaveAttribute('data-theme', 'night');
    expect(screen.getByText('Status: running')).toBeInTheDocument();

    await user.selectOptions(selector, 'day');

    expect(board).toHaveAttribute('data-theme', 'day');
    expect(screen.getByText('Status: running')).toBeInTheDocument();
  });

  it('preserves selected background mode after restart', async () => {
    const user = userEvent.setup();

    render(<DinoRunnerGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    const board = screen.getByRole('application', {
      name: 'Dino Runner board',
    });
    const selector = screen.getByRole('combobox', {
      name: 'Background mode',
    });

    await user.selectOptions(selector, 'night');
    await user.click(screen.getByRole('button', { name: 'Restart' }));

    expect(selector).toHaveValue('night');
    expect(board).toHaveAttribute('data-theme', 'night');
    expect(screen.getByText('Status: ready')).toBeInTheDocument();
  });

  it('renders a minimal ground line without large track markers', () => {
    render(<DinoRunnerGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    const ground = screen.getByTestId('dino-ground');

    expect(ground).toHaveClass('border-t-2');
    expect(ground.children).toHaveLength(0);
  });

  it('uses a taller mobile board while preserving the desktop aspect ratio', () => {
    render(<DinoRunnerGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    const board = screen.getByRole('application', {
      name: 'Dino Runner board',
    });

    expect(board).toHaveClass('aspect-[16/7]');
    expect(board).toHaveClass('sm:aspect-[3/1]');
  });

  it('renders the runner as one scalable shape aligned with the hitbox', () => {
    render(<DinoRunnerGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    const runner = screen.getByTestId('dino-runner');
    const shape = screen.getByTestId('dino-runner-shape');

    expect(shape.tagName.toLowerCase()).toBe('svg');
    expect(runner).toHaveAttribute('data-visual-width', '52');
    expect(runner).toHaveAttribute('data-visual-height', '64');
    expect(runner).toHaveAttribute('data-hitbox-width', '34');
    expect(runner).toHaveAttribute('data-hitbox-height', '58');
  });

  it('supports ducking with keyboard input and releases on keyup', async () => {
    const user = userEvent.setup();

    render(<DinoRunnerGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Start' }));
    await user.keyboard('{ArrowDown>}');

    expect(screen.getByTestId('dino-runner')).toHaveAttribute(
      'data-ducking',
      'true',
    );
    expect(screen.getByTestId('dino-runner')).toHaveAttribute(
      'data-visual-width',
      '66',
    );
    expect(screen.getByTestId('dino-runner')).toHaveAttribute(
      'data-hitbox-height',
      '34',
    );

    await user.keyboard('{/ArrowDown}');

    expect(screen.getByTestId('dino-runner')).toHaveAttribute(
      'data-ducking',
      'false',
    );
  });

  it('supports mobile jump and duck controls', async () => {
    const user = userEvent.setup();

    render(<DinoRunnerGame onGameOver={vi.fn()} onScoreChange={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Start' }));

    const duckButton = screen.getByRole('button', { name: 'Duck' });
    const pointerDown = new Event('pointerdown', {
      bubbles: true,
      cancelable: true,
    });

    fireEvent(duckButton, pointerDown);

    expect(pointerDown.defaultPrevented).toBe(true);
    expect(screen.getByTestId('dino-runner')).toHaveAttribute(
      'data-ducking',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Jump' })).toBeInTheDocument();

    fireEvent.pointerUp(duckButton);

    expect(screen.getByTestId('dino-runner')).toHaveAttribute(
      'data-ducking',
      'false',
    );
  });

  it('ends a run manually and reports it once', async () => {
    const onGameOver = vi.fn();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<DinoRunnerGame onGameOver={onGameOver} onScoreChange={vi.fn()} />);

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
    expect(screen.getByText('Status: game_over')).toBeInTheDocument();
  });

  it('restarts a run and clears the score', async () => {
    const user = userEvent.setup();
    const onScoreChange = vi.fn();

    render(<DinoRunnerGame onGameOver={vi.fn()} onScoreChange={onScoreChange} />);

    await user.click(screen.getByRole('button', { name: 'Start' }));
    await user.click(screen.getByRole('button', { name: 'Restart' }));

    expect(onScoreChange).toHaveBeenCalledWith(0);
    expect(screen.getByText('Status: ready')).toBeInTheDocument();
  });
});
