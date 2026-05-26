import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NewPostForm } from './NewPostForm';
import { useCreatePost } from '../../hooks/queries/posts/useCreatePost';
import type { ApiError } from '@forum/shared';

type UseCreatePostReturn = ReturnType<typeof useCreatePost>;

function createUseCreatePostMock(
  overrides: Partial<UseCreatePostReturn> = {},
): UseCreatePostReturn {
  return {
    mutate: vi.fn(),
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    status: 'idle',
    isIdle: true,
    isPending: false,
    isSuccess: false,
    isError: false,
    isPaused: false,
    failureCount: 0,
    failureReason: null,
    data: undefined,
    error: null,
    variables: undefined,
    submittedAt: 0,
    context: undefined,
    ...overrides,
  } as UseCreatePostReturn;
}

const mutateMock = vi.fn();

vi.mock('../../hooks/queries/posts/useCreatePost', () => ({
  useCreatePost: vi.fn(),
}));

vi.mock('../../ui/feedback/ErrorState', () => ({
  ErrorState: ({
    error,
  }: {
    error: { message?: string; error?: { message?: string } };
  }) => <div>{error.message ?? error.error?.message ?? 'Error'}</div>,
}));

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

describe('NewPostForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useCreatePost).mockReturnValue(
      createUseCreatePostMock({
        mutate: mutateMock,
      }),
    );
  });

  it('disables submit button when textarea is empty', () => {
    render(<NewPostForm topicId={1} />);

    expect(screen.getByRole('button', { name: 'Add post' })).toBeDisabled();
  });

  it('enables submit button when textarea has content', () => {
    render(<NewPostForm topicId={1} />);

    fireEvent.change(screen.getByPlaceholderText('Write your response…'), {
      target: { value: 'Hello world' },
    });

    expect(screen.getByRole('button', { name: 'Add post' })).not.toBeDisabled();
  });

  it('calls mutate with textarea value on submit', () => {
    render(<NewPostForm topicId={7} />);

    fireEvent.change(screen.getByPlaceholderText('Write your response…'), {
      target: { value: 'My first post' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Add post' }));

    expect(mutateMock).toHaveBeenCalledTimes(1);
    expect(mutateMock).toHaveBeenCalledWith(
      'My first post',
      expect.objectContaining({
        onSuccess: expect.any(Function),
      }),
    );
  });

  it('inserts emoji at the textarea cursor', async () => {
    const user = userEvent.setup();

    render(<NewPostForm topicId={7} />);

    const textarea = screen.getByPlaceholderText('Write your response…');
    await user.type(textarea, 'Hello world');
    textarea.setSelectionRange(6, 6);

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));
    await user.click(await screen.findByRole('button', { name: 'Pick fire' }));

    expect(textarea).toHaveValue('Hello 🔥world');
  });

  it('shows loading state when mutation is pending', () => {
    vi.mocked(useCreatePost).mockReturnValue(
      createUseCreatePostMock({
        mutate: mutateMock,
        isPending: true,
      }),
    );

    render(<NewPostForm topicId={1} />);

    expect(screen.getByRole('button', { name: 'Adding…' })).toBeDisabled();
    expect(screen.getByPlaceholderText('Write your response…')).toBeDisabled();
  });

  it('clears textarea after successful mutation', () => {
    let capturedOnSuccess: (() => void) | undefined;

    const mutateMock = vi.fn((_body, options) => {
      capturedOnSuccess = options?.onSuccess;
    });

    vi.mocked(useCreatePost).mockReturnValue(
      createUseCreatePostMock({
        mutate: mutateMock,
      }),
    );

    render(<NewPostForm topicId={1} />);

    const textarea = screen.getByPlaceholderText('Write your response…');

    fireEvent.change(textarea, {
      target: { value: 'Hello world' },
    });

    expect(textarea).toHaveValue('Hello world');

    fireEvent.click(screen.getByRole('button', { name: 'Add post' }));

    act(() => {
      capturedOnSuccess?.();
    });

    expect(textarea).toHaveValue('');
  });

  it('renders error state when mutation returns an error', () => {
    vi.mocked(useCreatePost).mockReturnValue(
      createUseCreatePostMock({
        error: {
          error: {
            code: 'validation_error',
            message: 'Validation failed',
            details: {},
          },
        } as ApiError,
      }),
    );

    render(<NewPostForm topicId={1} />);

    expect(screen.getByText('Validation failed')).toBeInTheDocument();
  });
});
