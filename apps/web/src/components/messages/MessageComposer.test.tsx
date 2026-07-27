import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { MessageComposer } from './MessageComposer';
import { useCreateMessage } from '../../hooks/queries/messages/useCreateMessage';

type UseCreateMessageReturn = ReturnType<typeof useCreateMessage>;

const createMessageMutateAsyncMock = vi.fn();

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

vi.mock('../../hooks/queries/messages/useCreateMessage', () => ({
  useCreateMessage: vi.fn(),
}));

function mutationResult(
  overrides: Partial<UseCreateMessageReturn> = {},
): UseCreateMessageReturn {
  return {
    mutate: vi.fn(),
    mutateAsync: createMessageMutateAsyncMock,
    error: null,
    isPending: false,
    ...overrides,
  } as UseCreateMessageReturn;
}

describe('MessageComposer', () => {
  it('sends with the submit button', async () => {
    const user = userEvent.setup();

    renderComposer();

    await user.type(screen.getByPlaceholderText('Write a message'), 'Hello');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(createMessageMutateAsyncMock).toHaveBeenCalledWith({
      conversationId: 3,
      body: 'Hello',
    });
  });

  it('sends with Enter', async () => {
    const user = userEvent.setup();

    renderComposer();

    await user.type(screen.getByPlaceholderText('Write a message'), 'Hello');
    await user.keyboard('{Enter}');

    expect(createMessageMutateAsyncMock).toHaveBeenCalledWith({
      conversationId: 3,
      body: 'Hello',
    });
  });

  it('does not submit with Shift+Enter', async () => {
    const user = userEvent.setup();

    renderComposer();

    const textarea = screen.getByPlaceholderText('Write a message');
    await user.type(textarea, 'Line one');
    await user.keyboard('{Shift>}{Enter}{/Shift}');
    await user.type(textarea, 'Line two');

    expect(textarea).toHaveValue('Line one\nLine two');
    expect(createMessageMutateAsyncMock).not.toHaveBeenCalled();
  });

  it('does not submit an empty message', async () => {
    const user = userEvent.setup();

    renderComposer();

    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    await user.type(screen.getByPlaceholderText('Write a message'), '   ');
    await user.keyboard('{Enter}');

    expect(createMessageMutateAsyncMock).not.toHaveBeenCalled();
  });

  it('inserts emoji without submitting', async () => {
    const user = userEvent.setup();

    renderComposer();

    const textarea = screen.getByPlaceholderText('Write a message');
    await user.type(textarea, 'Hello world');
    textarea.setSelectionRange(6, 6);

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));
    await user.click(await screen.findByRole('button', { name: 'Pick fire' }));

    expect(textarea).toHaveValue('Hello 🔥world');
    expect(createMessageMutateAsyncMock).not.toHaveBeenCalled();
  });

  it('renders image upload as an icon button beside the emoji control', () => {
    renderComposer();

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
    const { container } = renderComposer();
    const input = getFileInput(container);
    const clickSpy = vi.spyOn(input, 'click');

    await user.click(screen.getByRole('button', { name: 'Add images' }));

    expect(clickSpy).toHaveBeenCalledOnce();
  });

  it('enables sending image-only messages after upload', async () => {
    const user = userEvent.setup();
    const { container } = renderComposer();
    const file = imageFile();

    await user.upload(getFileInput(container), file);

    expect(screen.getAllByText('1/3 images').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(createMessageMutateAsyncMock).toHaveBeenCalledWith({
      conversationId: 3,
      body: '',
      images: [file],
    });
  });

  it('disables composer controls while pending', () => {
    vi.mocked(useCreateMessage).mockReturnValue(
      mutationResult({ isPending: true }),
    );

    renderComposer();

    expect(screen.getByRole('button', { name: 'Add images' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Add emoji' })).toBeDisabled();
    expect(screen.getByPlaceholderText('Write a message')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Sending...' })).toBeDisabled();
  });

  it('clears body and images after successful send', async () => {
    const user = userEvent.setup();
    const { container } = renderComposer();
    const file = imageFile();

    await user.type(screen.getByPlaceholderText('Write a message'), 'Hello');
    await user.upload(getFileInput(container), file);
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(screen.getByPlaceholderText('Write a message')).toHaveValue('');
    expect(screen.queryByText('1/3 images')).not.toBeInTheDocument();
  });

  it('renders create message errors locally', () => {
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'Message failed',
        details: {},
      },
    };
    vi.mocked(useCreateMessage).mockReturnValue(mutationResult({ error }));

    renderComposer();

    expect(screen.getByText('Message failed')).toBeInTheDocument();
  });
});

beforeEach(() => {
  vi.clearAllMocks();
  createMessageMutateAsyncMock.mockReset();
  vi.mocked(useCreateMessage).mockReturnValue(mutationResult());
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

function renderComposer() {
  return render(<MessageComposer conversationId={3} />);
}
