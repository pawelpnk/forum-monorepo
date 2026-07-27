import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { copyTextToClipboard } from '../../helpers/copyTextToClipboard';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { useDeleteFilePackage } from '../../hooks/queries/filePackages/useDeleteFilePackage';
import { useFilePackages } from '../../hooks/queries/filePackages/useFilePackages';
import { useToggleFilePackageVisibility } from '../../hooks/queries/filePackages/useToggleFilePackageVisibility';
import * as downloadArchiveUtils from '../../utils/filePackages/downloadFilePackageArchive';
import {
  filePackage,
  filePackagesResponse,
} from '../../hooks/queries/filePackages/filePackageHookTestFixtures';
import { FilePackageList } from './FilePackageList';

type UseAuthAccessReturn = ReturnType<typeof useAuthAccess>;
type UseFilePackagesReturn = ReturnType<typeof useFilePackages>;
type UseToggleFilePackageVisibilityReturn = ReturnType<
  typeof useToggleFilePackageVisibility
>;
type UseDeleteFilePackageReturn = ReturnType<typeof useDeleteFilePackage>;

const toggleMutateMock = vi.fn();
const deleteMutateMock = vi.fn();

vi.mock('../../helpers/copyTextToClipboard', () => ({
  copyTextToClipboard: vi.fn(),
}));

vi.mock('../../ui/auth/useAuthAccess', () => ({
  useAuthAccess: vi.fn(),
}));

vi.mock('../../hooks/queries/filePackages/useFilePackages', () => ({
  useFilePackages: vi.fn(),
}));

vi.mock(
  '../../hooks/queries/filePackages/useToggleFilePackageVisibility',
  () => ({
    useToggleFilePackageVisibility: vi.fn(),
  }),
);

vi.mock('../../hooks/queries/filePackages/useDeleteFilePackage', () => ({
  useDeleteFilePackage: vi.fn(),
}));

vi.mock('../../ui/feedback/ErrorState', () => ({
  ErrorState: ({ error }: { error: ApiError }) => (
    <div>{error.error.message}</div>
  ),
}));

function createAuthAccessMock(
  overrides: Partial<UseAuthAccessReturn> = {},
): UseAuthAccessReturn {
  return {
    status: 'authenticated',
    user: {
      id: 1,
      email: 'member@example.com',
      username: 'member',
      role: 'member',
    },
    isAuthenticated: true,
    isAdmin: false,
    ...overrides,
  };
}

function createFilePackagesQueryMock(
  overrides: Partial<UseFilePackagesReturn> = {},
): UseFilePackagesReturn {
  return {
    data: filePackagesResponse,
    error: null,
    isLoading: false,
    ...overrides,
  } as UseFilePackagesReturn;
}

function createMutationMock<T>(
  mutate: ReturnType<typeof vi.fn>,
  overrides: Partial<T> = {},
) {
  return {
    mutate,
    mutateAsync: vi.fn(),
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
  } as T;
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

describe('FilePackageList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(copyTextToClipboard).mockResolvedValue(undefined);
    vi.spyOn(
      downloadArchiveUtils,
      'downloadFilePackageArchive',
    ).mockResolvedValue(undefined);
    vi.mocked(useAuthAccess).mockReturnValue(createAuthAccessMock());
    vi.mocked(useFilePackages).mockReturnValue(createFilePackagesQueryMock());
    vi.mocked(useToggleFilePackageVisibility).mockReturnValue(
      createMutationMock<UseToggleFilePackageVisibilityReturn>(
        toggleMutateMock,
      ),
    );
    vi.mocked(useDeleteFilePackage).mockReturnValue(
      createMutationMock<UseDeleteFilePackageReturn>(deleteMutateMock),
    );
  });

  it('renders loading state', () => {
    vi.mocked(useFilePackages).mockReturnValue(
      createFilePackagesQueryMock({ isLoading: true }),
    );

    render(<FilePackageList />);

    expect(useFilePackages).toHaveBeenCalledWith(true);
    expect(screen.getByText('Loading packages...')).toBeInTheDocument();
  });

  it('renders empty state', () => {
    vi.mocked(useFilePackages).mockReturnValue(
      createFilePackagesQueryMock({ data: { file_packages: [] } }),
    );

    render(<FilePackageList />);

    expect(screen.getByText('No file packages yet')).toBeInTheDocument();
  });

  it('renders package cards', () => {
    render(<FilePackageList />);

    expect(screen.getByText('Launch files')).toBeInTheDocument();
    expect(screen.getByText('Processing files')).toBeInTheDocument();
  });

  it('copies a public ready package link and clears copied indicator', async () => {
    const user = userEvent.setup();
    const originalSetTimeout = window.setTimeout.bind(window);
    let copiedTimeoutHandler: TimerHandler | undefined;
    const setTimeoutSpy = vi
      .spyOn(window, 'setTimeout')
      .mockImplementation((handler: TimerHandler, timeout?: number) => {
        if (timeout === 2000) {
          copiedTimeoutHandler = handler;
          return 1;
        }

        return originalSetTimeout(handler, timeout);
      });

    try {
      render(<FilePackageList />);

      await user.click(screen.getByRole('button', { name: 'Copy link' }));

      expect(copyTextToClipboard).toHaveBeenCalledWith(
        filePackage.download_url,
      );
      expect(await screen.findByText('Copied!')).toBeInTheDocument();
      expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 2000);

      act(() => {
        if (typeof copiedTimeoutHandler === 'function') {
          copiedTimeoutHandler();
        }
      });

      await waitFor(() => {
        expect(screen.queryByText('Copied!')).not.toBeInTheDocument();
      });
    } finally {
      setTimeoutSpy.mockRestore();
    }
  });

  it('renders copy link errors', async () => {
    const user = userEvent.setup();

    vi.mocked(copyTextToClipboard).mockRejectedValue(new Error('Copy failed'));

    render(<FilePackageList />);

    await user.click(screen.getByRole('button', { name: 'Copy link' }));

    expect(
      await screen.findByText('Could not copy the download link.'),
    ).toBeInTheDocument();
  });

  it('downloads packages through the download helper', async () => {
    const user = userEvent.setup();

    render(<FilePackageList />);

    await user.click(screen.getByRole('link', { name: 'Download' }));

    expect(
      downloadArchiveUtils.downloadFilePackageArchive,
    ).toHaveBeenCalledWith(filePackage, filePackage.download_url);
  });

  it('renders download fallback errors', async () => {
    const user = userEvent.setup();

    vi.mocked(
      downloadArchiveUtils.downloadFilePackageArchive,
    ).mockRejectedValue('failed');

    render(<FilePackageList />);

    await user.click(screen.getByRole('link', { name: 'Download' }));

    expect(await screen.findByText('Download failed.')).toBeInTheDocument();
  });

  it('toggles package visibility', async () => {
    const user = userEvent.setup();

    render(<FilePackageList />);

    await user.click(screen.getByRole('button', { name: 'Make private' }));

    expect(toggleMutateMock).toHaveBeenCalledWith({
      filePackageId: filePackage.id,
      publicAccess: false,
    });
  });

  it('deletes a package after confirmation', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<FilePackageList />);

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

    expect(confirmSpy).toHaveBeenCalledWith('Delete Launch files?');
    expect(deleteMutateMock).toHaveBeenCalledWith(filePackage.id);

    confirmSpy.mockRestore();
  });

  it('does not delete a package when confirmation is cancelled', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    render(<FilePackageList />);

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

    expect(confirmSpy).toHaveBeenCalledWith('Delete Launch files?');
    expect(deleteMutateMock).not.toHaveBeenCalled();

    confirmSpy.mockRestore();
  });

  it('renders list query and mutation errors', () => {
    vi.mocked(useFilePackages).mockReturnValue(
      createFilePackagesQueryMock({
        error: apiError('Could not load packages'),
      }),
    );
    vi.mocked(useToggleFilePackageVisibility).mockReturnValue(
      createMutationMock<UseToggleFilePackageVisibilityReturn>(
        toggleMutateMock,
        {
          error: apiError('Could not update visibility'),
        },
      ),
    );

    render(<FilePackageList />);

    expect(screen.getByText('Could not load packages')).toBeInTheDocument();
    expect(screen.getByText('Could not update visibility')).toBeInTheDocument();
  });
});
