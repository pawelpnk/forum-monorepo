import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmojiPickerButton } from './EmojiPickerButton';

vi.mock('emoji-picker-react', () => ({
  default: ({
    onEmojiClick,
  }: {
    onEmojiClick: (emojiData: { emoji: string }) => void;
  }) => (
    <button type="button" onClick={() => onEmojiClick({ emoji: '🔥' })}>
      Pick fire
    </button>
  ),
}));

describe('EmojiPickerButton', () => {
  it('opens and selects an emoji', async () => {
    const user = userEvent.setup();
    const onEmojiSelect = vi.fn();

    render(<EmojiPickerButton onEmojiSelect={onEmojiSelect} />);

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));
    await user.click(await screen.findByRole('button', { name: 'Pick fire' }));

    expect(onEmojiSelect).toHaveBeenCalledWith('🔥');
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Pick fire' })).toBeNull();
    });
  });

  it('closes on escape', async () => {
    const user = userEvent.setup();

    render(<EmojiPickerButton onEmojiSelect={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));
    expect(
      await screen.findByRole('button', { name: 'Pick fire' }),
    ).toBeInTheDocument();

    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Pick fire' })).toBeNull();
    });
  });

  it('closes on outside click', async () => {
    const user = userEvent.setup();

    render(
      <>
        <EmojiPickerButton onEmojiSelect={vi.fn()} />
        <button type="button">Outside</button>
      </>,
    );

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));
    expect(
      await screen.findByRole('button', { name: 'Pick fire' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Outside' }));

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Pick fire' })).toBeNull();
    });
  });

  it('does not open when disabled', async () => {
    const user = userEvent.setup();

    render(<EmojiPickerButton disabled onEmojiSelect={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));

    expect(screen.queryByRole('button', { name: 'Pick fire' })).toBeNull();
  });
});
