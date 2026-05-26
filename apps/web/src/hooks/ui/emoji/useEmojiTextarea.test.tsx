import { useState } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useEmojiTextarea } from './useEmojiTextarea';

describe('useEmojiTextarea', () => {
  it('inserts emoji at the current cursor and restores focus', async () => {
    const user = userEvent.setup();

    render(<Harness />);

    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'Hello world');

    act(() => {
      textarea.setSelectionRange(6, 6);
    });

    await user.click(screen.getByRole('button', { name: 'Insert emoji' }));

    expect(textarea).toHaveValue('Hello 🔥world');
    await waitFor(() => {
      expect(document.activeElement).toBe(textarea);
      expect(textarea).toHaveProperty('selectionStart', 8);
      expect(textarea).toHaveProperty('selectionEnd', 8);
    });
  });

  it('replaces selected text', async () => {
    const user = userEvent.setup();

    render(<Harness />);

    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'Hello world');

    act(() => {
      textarea.setSelectionRange(6, 11);
    });

    await user.click(screen.getByRole('button', { name: 'Insert emoji' }));

    expect(textarea).toHaveValue('Hello 🔥');
  });
});

function Harness() {
  const [value, setValue] = useState('');
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value,
    onChange: setValue,
  });

  return (
    <>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <button type="button" onClick={() => insertEmoji('🔥')}>
        Insert emoji
      </button>
    </>
  );
}
