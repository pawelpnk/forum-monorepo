import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { LoungeReplyForm } from './LoungeReplyForm';
import { useCreateLoungeReply } from '../../hooks/queries/lounge/useCreateLoungeReply';

type UseCreateLoungeReplyReturn = ReturnType<typeof useCreateLoungeReply>;

const createReplyMutateMock = vi.fn();

vi.mock('emoji-picker-react', () => ({
  default: ({
    onEmojiClick,
  }: {
    onEmojiClick: (emojiData: { emoji: string }) => void;
  }) => (
    <button type="button" onClick={() => onEmojiClick({ emoji: '❤️' })}>
      Pick heart
    </button>
  ),
}));

vi.mock('../../hooks/queries/lounge/useCreateLoungeReply', () => ({
  useCreateLoungeReply: vi.fn(),
}));

function createMutationMock(
  overrides: Partial<UseCreateLoungeReplyReturn> = {},
): UseCreateLoungeReplyReturn {
  return {
    mutate: createReplyMutateMock,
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
  } as UseCreateLoungeReplyReturn;
}

function renderForm(
  overrides: Partial<Parameters<typeof LoungeReplyForm>[0]> = {},
) {
  return render(
    <LoungeReplyForm
      loungePostId={7}
      onCancel={vi.fn()}
      onCreated={vi.fn()}
      {...overrides}
    />,
  );
}

describe('LoungeReplyForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createReplyMutateMock.mockReset();
    vi.mocked(useCreateLoungeReply).mockReturnValue(createMutationMock());
  });

  it('updates textarea and submits the reply body', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();

    renderForm({ onCancel });

    await user.type(
      screen.getByRole('textbox', { name: 'Reply to lounge post 7' }),
      'Reply!',
    );
    await user.click(screen.getByRole('button', { name: 'Post reply' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(createReplyMutateMock).toHaveBeenCalledWith(
      { loungePostId: 7, body: 'Reply!' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('disables submit when body is empty', () => {
    renderForm();

    expect(screen.getByRole('button', { name: 'Post reply' })).toBeDisabled();
  });

  it('inserts emoji at the textarea cursor', async () => {
    const user = userEvent.setup();

    renderForm();

    const textarea = screen.getByRole('textbox', {
      name: 'Reply to lounge post 7',
    });
    await user.type(textarea, 'Hello world');
    textarea.setSelectionRange(6, 6);

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));
    await user.click(await screen.findByRole('button', { name: 'Pick heart' }));

    expect(textarea).toHaveValue('Hello ❤️world');
  });

  it('renders ErrorState', () => {
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'Reply cannot be blank',
        details: {},
      },
    };

    vi.mocked(useCreateLoungeReply).mockReturnValue(
      createMutationMock({ error }),
    );

    renderForm();

    expect(screen.getByText('Reply cannot be blank')).toBeInTheDocument();
  });

  it('resets body and images after successful create', async () => {
    const user = userEvent.setup();
    const onCreated = vi.fn();
    const file = new File(['image'], 'reply.png', { type: 'image/png' });

    createReplyMutateMock.mockImplementation(
      (_variables: unknown, options?: { onSuccess?: () => void }) => {
        options?.onSuccess?.();
      },
    );

    renderForm({ onCreated });

    await user.type(
      screen.getByRole('textbox', { name: 'Reply to lounge post 7' }),
      'Reply with image',
    );
    await user.upload(screen.getByLabelText('Add images'), file);
    await user.click(screen.getByRole('button', { name: 'Post reply' }));

    expect(createReplyMutateMock).toHaveBeenCalledWith(
      { loungePostId: 7, body: 'Reply with image', images: [file] },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(onCreated).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('textbox', { name: 'Reply to lounge post 7' }),
    ).toHaveValue('');
    expect(
      screen.getByText('JPG or PNG only. 0/5 selected.'),
    ).toBeInTheDocument();
  });

  it('keeps body and images when create fails', async () => {
    const user = userEvent.setup();
    const onCreated = vi.fn();
    const file = new File(['image'], 'reply.png', { type: 'image/png' });

    renderForm({ onCreated });

    await user.type(
      screen.getByRole('textbox', { name: 'Reply to lounge post 7' }),
      'Reply with image',
    );
    await user.upload(screen.getByLabelText('Add images'), file);
    await user.click(screen.getByRole('button', { name: 'Post reply' }));

    expect(onCreated).not.toHaveBeenCalled();
    expect(
      screen.getByRole('textbox', { name: 'Reply to lounge post 7' }),
    ).toHaveValue('Reply with image');
    expect(
      screen.getByText('JPG or PNG only. 1/5 selected.'),
    ).toBeInTheDocument();
  });
});
