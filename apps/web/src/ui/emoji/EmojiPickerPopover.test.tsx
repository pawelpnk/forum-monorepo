import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmojiPickerPopover } from './EmojiPickerPopover';

vi.mock('emoji-picker-react', () => ({
  default: ({
    onEmojiClick,
    searchDisabled,
  }: {
    onEmojiClick: (emojiData: { emoji: string }) => void;
    searchDisabled: boolean;
  }) => (
    <div>
      <span>Search enabled: {String(!searchDisabled)}</span>
      <button type="button" onClick={() => onEmojiClick({ emoji: '😂' })}>
        Pick laugh
      </button>
    </div>
  ),
}));

describe('EmojiPickerPopover', () => {
  it('renders the lazy picker and returns the selected emoji', async () => {
    const user = userEvent.setup();
    const onEmojiSelect = vi.fn();

    render(<EmojiPickerPopover onEmojiSelect={onEmojiSelect} />);

    expect(await screen.findByText('Search enabled: true')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pick laugh' }));

    expect(onEmojiSelect).toHaveBeenCalledWith('😂');
  });
});
