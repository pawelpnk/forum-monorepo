import type { ApiError } from '@forum/shared';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCreateFilePackage } from '../../hooks/queries/filePackages/useCreateFilePackage';
import { filePackageResponse } from '../../hooks/queries/filePackages/filePackageHookTestFixtures';
import { FilePackageUploadPanel } from './FilePackageUploadPanel';

type UseCreateFilePackageReturn = ReturnType<typeof useCreateFilePackage>;

const createMutateMock = vi.fn();
const createMutateAsyncMock = vi.fn();

const file = new File(['alpha'], 'alpha.txt', {
  type: 'text/plain',
  lastModified: 123,
});

vi.mock('../../hooks/queries/filePackages/useCreateFilePackage', () => ({
  useCreateFilePackage: vi.fn(),
}));

vi.mock('../../ui/feedback/ErrorState', () => ({
  ErrorState: ({ error }: { error: ApiError }) => (
    <div>{error.error.message}</div>
  ),
}));

function createMutationMock(
  overrides: Partial<UseCreateFilePackageReturn> = {},
): UseCreateFilePackageReturn {
  return {
    mutate: createMutateMock,
    mutateAsync: createMutateAsyncMock,
    reset: vi.fn(),
    data: undefined,
    error: null,
    variables: undefined,
    isError: false,
    isIdle: true,
    isPaused: false,
    isPending: false,
    isSuccess: false,
    status: 'idle',
    failureCount: 0,
    failureReason: null,
    submittedAt: 0,
    context: undefined,
    ...overrides,
  } as UseCreateFilePackageReturn;
}

function apiError(message: string): ApiError {
  return {
    error: {
      code: 'error',
      message,
      details: {},
    },
  };
}

function renderPanel(
  overrides: Partial<Parameters<typeof FilePackageUploadPanel>[0]> = {},
) {
  const props = {
    onCreateStart: vi.fn(),
    onCreated: vi.fn(),
    ...overrides,
  };

  render(<FilePackageUploadPanel {...props} />);

  return props;
}

describe('FilePackageUploadPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createMutateAsyncMock.mockResolvedValue(filePackageResponse);
    vi.mocked(useCreateFilePackage).mockReturnValue(createMutationMock());
  });

  it('renders empty form fields and helper text', () => {
    renderPanel();

    expect(screen.getByLabelText('Package name')).toHaveValue('');
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(screen.getByText('0 selected - 0 B of 30 MB')).toBeInTheDocument();
    expect(
      screen.getByText('Leave blank to receive a generated password.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Public token link')).toBeInTheDocument();
    expect(
      screen.getByLabelText('Anyone with the token link can download'),
    ).toBeChecked();
  });

  it('validates required name and files', async () => {
    const user = userEvent.setup();
    const props = renderPanel();

    await user.click(screen.getByRole('button', { name: 'Create package' }));

    expect(await screen.findByText('Name is required.')).toBeInTheDocument();
    expect(screen.getByText('Select at least one file.')).toBeInTheDocument();
    expect(createMutateAsyncMock).not.toHaveBeenCalled();
    expect(props.onCreateStart).not.toHaveBeenCalled();
    expect(props.onCreated).not.toHaveBeenCalled();
  });

  it('validates selected file total size', async () => {
    const user = userEvent.setup();
    const largeFile = new File(['x'], 'large.bin', {
      type: 'application/octet-stream',
    });

    Object.defineProperty(largeFile, 'size', {
      value: 31 * 1024 * 1024,
    });

    const props = renderPanel();

    await user.type(screen.getByLabelText('Package name'), 'Large files');
    await user.upload(screen.getByLabelText('Files'), largeFile);
    await user.click(screen.getByRole('button', { name: 'Create package' }));

    expect(
      await screen.findByText('Selected files must be 30 MB or less in total.'),
    ).toBeInTheDocument();
    expect(createMutateAsyncMock).not.toHaveBeenCalled();
    expect(props.onCreateStart).not.toHaveBeenCalled();
    expect(props.onCreated).not.toHaveBeenCalled();
  });

  it('submits create payload, resets, and calls onCreated after create succeeds', async () => {
    const user = userEvent.setup();
    const props = renderPanel();

    await user.type(screen.getByLabelText('Package name'), 'Launch files');
    await user.type(screen.getByLabelText('Password'), 'secret');
    await user.upload(screen.getByLabelText('Files'), file);
    await user.click(
      screen.getByLabelText('Anyone with the token link can download'),
    );
    await user.click(screen.getByRole('button', { name: 'Create package' }));

    await waitFor(() => {
      expect(createMutateAsyncMock).toHaveBeenCalledWith({
        name: 'Launch files',
        files: [file],
        password: 'secret',
        public_access: false,
      });
    });
    expect(props.onCreateStart).toHaveBeenCalledTimes(1);
    expect(props.onCreated).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(screen.getByLabelText('Package name')).toHaveValue('');
      expect(screen.getByLabelText('Password')).toHaveValue('');
      expect(screen.getByText('0 selected - 0 B of 30 MB')).toBeInTheDocument();
      expect(
        screen.getByLabelText('Anyone with the token link can download'),
      ).toBeChecked();
    });
  });

  it('keeps form values and files when create does not succeed', async () => {
    const user = userEvent.setup();
    const props = renderPanel();

    createMutateAsyncMock.mockReturnValue(new Promise<void>(() => {}));

    await user.type(screen.getByLabelText('Package name'), 'Launch files');
    await user.type(screen.getByLabelText('Password'), 'secret');
    await user.upload(screen.getByLabelText('Files'), file);

    await user.click(screen.getByRole('button', { name: 'Create package' }));

    await waitFor(() => {
      expect(createMutateAsyncMock).toHaveBeenCalledWith({
        name: 'Launch files',
        files: [file],
        password: 'secret',
        public_access: true,
      });
    });
    expect(props.onCreateStart).toHaveBeenCalledTimes(1);
    expect(props.onCreated).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Package name')).toHaveValue('Launch files');
    expect(screen.getByLabelText('Password')).toHaveValue('secret');
    expect(screen.getByText('1 selected - 5 B of 30 MB')).toBeInTheDocument();
    expect(screen.getByText('alpha.txt - 5 B')).toBeInTheDocument();
  });

  it('renders create errors in the panel', () => {
    vi.mocked(useCreateFilePackage).mockReturnValue(
      createMutationMock({
        error: apiError('Could not create package'),
      }),
    );

    renderPanel();

    expect(screen.getByText('Could not create package')).toBeInTheDocument();
  });

  it('appends, removes, and deduplicates selected files', async () => {
    const user = userEvent.setup();
    const fileA = new File(['alpha'], 'alpha.txt', {
      type: 'text/plain',
      lastModified: 100,
    });
    const fileB = new File(['beta'], 'beta.txt', {
      type: 'text/plain',
      lastModified: 200,
    });

    renderPanel();

    const fileInput = screen.getByLabelText('Files');

    await user.type(screen.getByLabelText('Package name'), 'Launch files');
    await user.upload(fileInput, fileA);
    await user.upload(fileInput, fileB);

    expect(screen.getByText('alpha.txt - 5 B')).toBeInTheDocument();
    expect(screen.getByText('beta.txt - 4 B')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Remove' })[0]);

    expect(screen.queryByText('alpha.txt - 5 B')).not.toBeInTheDocument();
    expect(screen.getByText('beta.txt - 4 B')).toBeInTheDocument();

    await user.upload(fileInput, fileA);
    await user.upload(fileInput, fileA);

    expect(screen.getAllByText('alpha.txt - 5 B')).toHaveLength(1);
    expect(screen.getByText('beta.txt - 4 B')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Create package' }));

    await waitFor(() => {
      expect(createMutateAsyncMock).toHaveBeenCalledWith(
        expect.objectContaining({
          files: [fileB, fileA],
        }),
      );
    });
  });

  it('disables controls and renders pending submit text', () => {
    vi.mocked(useCreateFilePackage).mockReturnValue(
      createMutationMock({
        isPending: true,
      }),
    );

    renderPanel();

    expect(screen.getByLabelText('Package name')).toBeDisabled();
    expect(screen.getByLabelText('Files')).toBeDisabled();
    expect(screen.getByLabelText('Password')).toBeDisabled();
    expect(
      screen.getByLabelText('Anyone with the token link can download'),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Creating...' })).toBeDisabled();
  });
});
