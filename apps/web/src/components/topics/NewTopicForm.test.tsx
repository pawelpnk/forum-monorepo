import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { NewTopicForm } from './NewTopicForm';
import { useCreateTopic } from '../../hooks/queries/topics/useCreateTopic';

type UseCreateTopicReturn = ReturnType<typeof useCreateTopic>;

const mutateMock = vi.fn();

vi.mock('../../hooks/queries/topics/useCreateTopic', () => ({
  useCreateTopic: vi.fn(),
}));

vi.mock('../../helpers/errors', () => ({
  toUiError: vi.fn(
    (error: {
      error?: { code?: string; message?: string; details?: unknown };
    }) => ({
      title: 'Something went wrong',
      message: error.error?.message ?? 'Error',
      code: error.error?.code,
      details: error.error?.details ?? {},
    }),
  ),
}));

vi.mock('../../ui/feedback/ErrorState', () => ({
  ErrorState: ({ error }: { error: { title: string; message: string } }) => (
    <div>
      <h2>{error.title}</h2>
      <p>{error.message}</p>
    </div>
  ),
}));

function createUseCreateTopicMock(
  overrides: Partial<UseCreateTopicReturn> = {},
): UseCreateTopicReturn {
  return {
    mutate: mutateMock,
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
  } as UseCreateTopicReturn;
}

describe('NewTopicForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useCreateTopic).mockReturnValue(createUseCreateTopicMock());
  });

  it('renders input and create button', () => {
    render(<NewTopicForm categoryId={1} />);

    expect(
      screen.getByPlaceholderText('Start a new topic...'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Create topic' }),
    ).toBeInTheDocument();
  });

  it('disables submit when title is empty', () => {
    render(<NewTopicForm categoryId={1} />);

    expect(screen.getByRole('button', { name: 'Create topic' })).toBeDisabled();
  });

  it('calls mutation with topic title', async () => {
    const user = userEvent.setup();

    render(<NewTopicForm categoryId={7} />);

    await user.type(
      screen.getByPlaceholderText('Start a new topic...'),
      'My first topic',
    );
    await user.click(screen.getByRole('button', { name: 'Create topic' }));

    expect(mutateMock).toHaveBeenCalledWith(
      {
        topic: {
          title: 'My first topic',
        },
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
      }),
    );
  });

  it('clears input on success', async () => {
    const user = userEvent.setup();
    let capturedOnSuccess: (() => void) | undefined;

    vi.mocked(useCreateTopic).mockReturnValue(
      createUseCreateTopicMock({
        mutate: vi.fn((_body, options) => {
          capturedOnSuccess = options?.onSuccess;
        }),
      }),
    );

    render(<NewTopicForm categoryId={1} />);

    const input = screen.getByPlaceholderText('Start a new topic...');

    await user.type(input, 'My first topic');
    expect(input).toHaveValue('My first topic');

    await user.click(screen.getByRole('button', { name: 'Create topic' }));

    act(() => {
      capturedOnSuccess?.();
    });

    expect(input).toHaveValue('');
  });

  it('disables input and button while pending', () => {
    vi.mocked(useCreateTopic).mockReturnValue(
      createUseCreateTopicMock({
        isIdle: false,
        isPending: true,
        status: 'pending',
      }),
    );

    render(<NewTopicForm categoryId={1} />);

    expect(screen.getByPlaceholderText('Start a new topic...')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Creating...' })).toBeDisabled();
  });

  it('renders API error state when mutation returns an error', () => {
    vi.mocked(useCreateTopic).mockReturnValue(
      createUseCreateTopicMock({
        isError: true,
        isIdle: false,
        status: 'error',
        error: {
          error: {
            code: 'validation_error',
            message: 'Validation failed',
            details: {},
          },
        } as ApiError,
      }),
    );

    render(<NewTopicForm categoryId={1} />);

    expect(
      screen.getByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Validation failed')).toBeInTheDocument();
  });
});
