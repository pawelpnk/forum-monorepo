import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { useCreateLoungePost } from '../../hooks/queries/lounge/useCreateLoungePost';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { LoungePostForm } from './LoungePostForm';

type UseAuthAccessReturn = ReturnType<typeof useAuthAccess>;
type UseCreateLoungePostReturn = ReturnType<typeof useCreateLoungePost>;

const createPostMutateMock = vi.fn();

vi.mock('emoji-picker-react', () => ({
  default: ({
    onEmojiClick,
  }: {
    onEmojiClick: (emojiData: { emoji: string }) => void;
  }) => (
    <button type="button" onClick={() => onEmojiClick({ emoji: '😂' })}>
      Pick laugh
    </button>
  ),
}));

vi.mock('../../ui/auth/useAuthAccess', () => ({
  useAuthAccess: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useCreateLoungePost', () => ({
  useCreateLoungePost: vi.fn(),
}));

function createAuthAccessMock(
  overrides: Partial<UseAuthAccessReturn> = {},
): UseAuthAccessReturn {
  return {
    status: 'authenticated',
    user: { id: 1, email: 'alice@example.com', username: 'alice' },
    isAuthenticated: true,
    isAdmin: false,
    ...overrides,
  };
}

function createMutationMock(
  overrides: Partial<UseCreateLoungePostReturn> = {},
): UseCreateLoungePostReturn {
  return {
    mutate: createPostMutateMock,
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
  } as UseCreateLoungePostReturn;
}

function renderForm() {
  return render(<LoungePostForm />);
}

function apiError(message: string): ApiError {
  return {
    error: {
      code: 'validation_error',
      message,
      details: {},
    },
  };
}

describe('LoungePostForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuthAccess).mockReturnValue(createAuthAccessMock());
    vi.mocked(useCreateLoungePost).mockReturnValue(createMutationMock());
  });

  it('renders sign-in state for guests', () => {
    vi.mocked(useAuthAccess).mockReturnValue(
      createAuthAccessMock({
        status: 'guest',
        user: null,
        isAuthenticated: false,
      }),
    );

    renderForm();

    expect(
      screen.getByText('Sign in to create a lounge post.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: 'Create lounge post' }),
    ).not.toBeInTheDocument();
  });

  it('lets authenticated users type a body', async () => {
    const user = userEvent.setup();

    renderForm();

    const textarea = screen.getByRole('textbox', {
      name: 'Create lounge post',
    });
    await user.type(textarea, 'Hello!');

    expect(textarea).toHaveValue('Hello!');
    expect(screen.getByText('6 characters')).toBeInTheDocument();
  });

  it('inserts emoji at the textarea cursor', async () => {
    const user = userEvent.setup();

    renderForm();

    const textarea = screen.getByRole('textbox', {
      name: 'Create lounge post',
    });
    await user.type(textarea, 'Hello world');
    textarea.setSelectionRange(6, 6);

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));
    await user.click(await screen.findByRole('button', { name: 'Pick laugh' }));

    expect(textarea).toHaveValue('Hello 😂world');
  });

  it('submits a plain string payload for body-only posts', async () => {
    const user = userEvent.setup();

    renderForm();

    await user.type(
      screen.getByRole('textbox', { name: 'Create lounge post' }),
      'A fresh thought',
    );
    await user.click(screen.getByRole('button', { name: 'Post' }));

    expect(createPostMutateMock).toHaveBeenCalledWith(
      'A fresh thought',
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('disables submit when the body is blank', () => {
    renderForm();

    expect(screen.getByRole('button', { name: 'Post' })).toBeDisabled();
  });

  it('uses pending state for controls and submit text', () => {
    vi.mocked(useCreateLoungePost).mockReturnValue(
      createMutationMock({
        isPending: true,
      }),
    );

    renderForm();

    expect(screen.getByRole('button', { name: 'Posting...' })).toBeDisabled();
    expect(
      screen.getByRole('textbox', { name: 'Create lounge post' }),
    ).toBeDisabled();
  });

  it('resets body, images, and poll after successful submit', async () => {
    const user = userEvent.setup();
    const image = new File(['image'], 'image.jpg', { type: 'image/jpeg' });
    createPostMutateMock.mockImplementation(
      (_variables: unknown, options?: { onSuccess?: () => void }) => {
        options?.onSuccess?.();
      },
    );

    renderForm();

    const textarea = screen.getByRole('textbox', {
      name: 'Create lounge post',
    });
    await user.type(textarea, 'Post with extras');
    await user.upload(screen.getByLabelText('Add images'), image);
    await user.click(screen.getByRole('button', { name: 'Add poll' }));
    await user.type(
      screen.getByRole('textbox', { name: 'Poll question' }),
      'Favorite option?',
    );
    await user.type(
      screen.getByRole('textbox', { name: 'Poll option 1' }),
      'One',
    );
    await user.type(
      screen.getByRole('textbox', { name: 'Poll option 2' }),
      'Two',
    );
    await user.click(screen.getByRole('button', { name: 'Post' }));

    expect(createPostMutateMock).toHaveBeenCalledWith(
      {
        body: 'Post with extras',
        images: [image],
        poll: {
          question: 'Favorite option?',
          options: ['One', 'Two'],
          duration: '24h',
        },
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(textarea).toHaveValue('');
    expect(
      screen.getByText('JPG or PNG only. 0/5 selected.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: 'Poll question' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Add poll' }),
    ).toBeInTheDocument();
  });

  it('renders create errors in the form', () => {
    vi.mocked(useCreateLoungePost).mockReturnValue(
      createMutationMock({
        error: apiError('Body cannot be blank'),
        isError: true,
        status: 'error',
      }),
    );

    renderForm();

    expect(screen.getByText('Body cannot be blank')).toBeInTheDocument();
  });
});
