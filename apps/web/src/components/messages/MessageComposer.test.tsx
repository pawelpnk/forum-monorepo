import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MessageComposer } from './MessageComposer';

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

describe('MessageComposer', () => {
  it('sends with the submit button', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderComposer({ onSubmit });

    await user.type(screen.getByPlaceholderText('Write a message'), 'Hello');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('sends with Enter', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderComposer({ onSubmit });

    await user.type(screen.getByPlaceholderText('Write a message'), 'Hello');
    await user.keyboard('{Enter}');

    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('does not submit with Shift+Enter', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderComposer({ onSubmit });

    const textarea = screen.getByPlaceholderText('Write a message');
    await user.type(textarea, 'Line one');
    await user.keyboard('{Shift>}{Enter}{/Shift}');
    await user.type(textarea, 'Line two');

    expect(textarea).toHaveValue('Line one\nLine two');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('does not submit an empty message', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderComposer({ onSubmit });

    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    await user.type(screen.getByPlaceholderText('Write a message'), '   ');
    await user.keyboard('{Enter}');

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('inserts emoji without submitting', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderComposer({ onSubmit });

    const textarea = screen.getByPlaceholderText('Write a message');
    await user.type(textarea, 'Hello world');
    textarea.setSelectionRange(6, 6);

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));
    await user.click(await screen.findByRole('button', { name: 'Pick fire' }));

    expect(textarea).toHaveValue('Hello 🔥world');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('renders image upload as an icon button beside the emoji control', () => {
    renderComposer({ onSubmit: vi.fn() });

    expect(
      screen.getByRole('button', { name: 'Add images' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Add emoji' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Add images')).not.toBeInTheDocument();
  });

  it('opens image upload from the icon button', async () => {
    const user = userEvent.setup();
    const { container } = renderComposer({ onSubmit: vi.fn() });
    const input = getFileInput(container);
    const clickSpy = vi.spyOn(input, 'click');

    await user.click(screen.getByRole('button', { name: 'Add images' }));

    expect(clickSpy).toHaveBeenCalledOnce();
  });

  it('enables sending image-only messages after upload', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { container } = renderComposer({ onSubmit });
    const file = imageFile();

    await user.upload(getFileInput(container), file);

    expect(screen.getAllByText('1/3 images').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('disables composer controls while pending', () => {
    renderComposer({ isPending: true, onSubmit: vi.fn() });

    expect(screen.getByRole('button', { name: 'Add images' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Add emoji' })).toBeDisabled();
    expect(screen.getByPlaceholderText('Write a message')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Sending...' })).toBeDisabled();
  });
});

function imageFile(name = 'image.jpg') {
  return new File(['image'], name, { type: 'image/jpeg' });
}

function getFileInput(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');

  if (!input) {
    throw new Error('Expected file input to be rendered');
  }

  return input;
}

function renderComposer({
  isPending = false,
  onSubmit,
}: {
  isPending?: boolean;
  onSubmit: () => void;
}) {
  function Harness() {
    const [body, setBody] = useState('');
    const [images, setImages] = useState<File[]>([]);

    return (
      <MessageComposer
        body={body}
        images={images}
        isPending={isPending}
        onBodyChange={setBody}
        onImagesChange={setImages}
        onSubmit={onSubmit}
      />
    );
  }

  return render(<Harness />);
}
