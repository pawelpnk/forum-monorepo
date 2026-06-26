import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FilePackagesPage } from './FilePackagesPage';
import { useAuth } from '../../ui/auth/useAuth';
import { useCreateFilePackage } from '../../hooks/queries/filePackages/useCreateFilePackage';
import { useDeleteFilePackage } from '../../hooks/queries/filePackages/useDeleteFilePackage';
import { useFilePackages } from '../../hooks/queries/filePackages/useFilePackages';
import { useToggleFilePackageVisibility } from '../../hooks/queries/filePackages/useToggleFilePackageVisibility';
import * as downloadArchiveUtils from '../../utils/filePackages/downloadFilePackageArchive';
import {
  filePackage,
  filePackageResponse,
  filePackagesResponse,
} from '../../hooks/queries/filePackages/filePackageHookTestFixtures';

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseFilePackagesReturn = ReturnType<typeof useFilePackages>;
type UseCreateFilePackageReturn = ReturnType<typeof useCreateFilePackage>;
type UseToggleFilePackageVisibilityReturn = ReturnType<
  typeof useToggleFilePackageVisibility
>;
type UseDeleteFilePackageReturn = ReturnType<typeof useDeleteFilePackage>;

const createMutateMock = vi.fn();
const toggleMutateMock = vi.fn();
const deleteMutateMock = vi.fn();
const writeTextMock = vi.fn();

vi.mock('../../ui/auth/AuthenticatedOnly', () => ({
  AuthenticatedOnly: ({ children }: { children: ReactNode }) => children,
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../hooks/queries/filePackages/useFilePackages', () => ({
  useFilePackages: vi.fn(),
}));

vi.mock('../../hooks/queries/filePackages/useCreateFilePackage', () => ({
  useCreateFilePackage: vi.fn(),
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

vi.mock('../../app/auth/authSession', () => ({
  getAccessToken: vi.fn(() => 'access-token'),
}));

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: {
      id: 1,
      email: 'member@example.com',
      username: 'member',
      role: 'member',
    },
    status: 'authenticated',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
    ...overrides,
  };
}

function createFilePackagesQueryMock(
  overrides: Partial<UseFilePackagesReturn> = {},
) {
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

describe('FilePackagesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'isSecureContext', {
      value: true,
      configurable: true,
    });
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: writeTextMock,
      },
      configurable: true,
    });
    writeTextMock.mockResolvedValue(undefined);
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useFilePackages).mockReturnValue(createFilePackagesQueryMock());
    vi.mocked(useCreateFilePackage).mockReturnValue(
      createMutationMock<UseCreateFilePackageReturn>(createMutateMock),
    );
    vi.mocked(useToggleFilePackageVisibility).mockReturnValue(
      createMutationMock<UseToggleFilePackageVisibilityReturn>(
        toggleMutateMock,
      ),
    );
    vi.mocked(useDeleteFilePackage).mockReturnValue(
      createMutationMock<UseDeleteFilePackageReturn>(deleteMutateMock),
    );
  });

  it('validates required name and files', async () => {
    const user = userEvent.setup();

    render(<FilePackagesPage />);

    await user.click(screen.getByRole('button', { name: 'Create package' }));

    expect(screen.getByText('Name is required.')).toBeInTheDocument();
    expect(screen.getByText('Select at least one file.')).toBeInTheDocument();
    expect(createMutateMock).not.toHaveBeenCalled();
  });

  it('validates selected file total size', async () => {
    const user = userEvent.setup();
    const largeFile = new File(['x'], 'large.bin', {
      type: 'application/octet-stream',
    });

    Object.defineProperty(largeFile, 'size', {
      value: 31 * 1024 * 1024,
    });

    render(<FilePackagesPage />);

    await user.type(screen.getByLabelText('Package name'), 'Large files');
    await user.upload(screen.getByLabelText('Files'), largeFile);
    await user.click(screen.getByRole('button', { name: 'Create package' }));

    expect(
      screen.getByText('Selected files must be 30 MB or less in total.'),
    ).toBeInTheDocument();
    expect(createMutateMock).not.toHaveBeenCalled();
  });

  it('submits selected files and shows the preparation notice', async () => {
    const user = userEvent.setup();
    const file = new File(['alpha'], 'alpha.txt', { type: 'text/plain' });

    createMutateMock.mockImplementation((_input, options) => {
      options.onSuccess(filePackageResponse);
    });

    render(<FilePackagesPage />);

    await user.type(screen.getByLabelText('Package name'), 'Launch files');
    await user.type(screen.getByLabelText('Password'), 'secret-password');
    await user.upload(screen.getByLabelText('Files'), file);
    await user.click(screen.getByRole('button', { name: 'Create package' }));

    expect(createMutateMock).toHaveBeenCalledWith(
      {
        name: 'Launch files',
        files: [file],
        password: 'secret-password',
        public_access: true,
      },
      expect.any(Object),
    );
    expect(
      screen.getByText(
        'Your ZIP is being prepared. The password will be sent to your demo mailbox.',
      ),
    ).toBeInTheDocument();
  });

  it('appends, removes, re-adds, and deduplicates selected files before submit', async () => {
    const user = userEvent.setup();
    const fileA = new File(['alpha'], 'alpha.txt', {
      type: 'text/plain',
      lastModified: 100,
    });
    const fileB = new File(['beta'], 'beta.txt', {
      type: 'text/plain',
      lastModified: 200,
    });

    createMutateMock.mockImplementation((_input, options) => {
      options.onSuccess(filePackageResponse);
    });

    render(<FilePackagesPage />);

    const fileInput = screen.getByLabelText('Files');

    await user.type(screen.getByLabelText('Package name'), 'Launch files');
    await user.upload(fileInput, fileA);

    expect(screen.getByText('alpha.txt - 5 B')).toBeInTheDocument();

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

    expect(createMutateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        files: [fileB, fileA],
      }),
      expect.any(Object),
    );
  });

  it('renders package statuses, actions, token download URL, and public copy link', async () => {
    const user = userEvent.setup();

    render(<FilePackagesPage />);

    await user.click(screen.getByRole('button', { name: 'My packages list' }));

    expect(screen.getByText('Launch files')).toBeInTheDocument();
    expect(screen.getByText('Processing files')).toBeInTheDocument();
    expect(screen.getByText('ready')).toBeInTheDocument();
    expect(screen.getByText('processing')).toBeInTheDocument();
    expect(screen.getByText('Public')).toBeInTheDocument();
    expect(screen.getByText('Private')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Download' })).toHaveAttribute(
      'href',
      filePackage.download_url,
    );
    expect(
      screen.getByRole('button', { name: 'Copy link' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Make/ })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(2);
  });

  it('copies only public ready package links', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    const requestUrlSpy = vi.spyOn(
      downloadArchiveUtils,
      'filePackageDownloadRequestUrl',
    );
    const downloadSpy = vi.spyOn(
      downloadArchiveUtils,
      'downloadFilePackageArchive',
    );
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);

    vi.stubGlobal('fetch', fetchMock);
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: writeTextMock,
      },
      configurable: true,
    });
    const privateReadyPackage = {
      ...filePackage,
      id: 31,
      name: 'Private ready',
      public_access: false,
      download_token: 'private-ready-token',
      download_url:
        'https://files.example.test/api/file_packages/private-ready-token/download',
      zip_filename: 'Private ready.zip',
    };

    vi.mocked(useFilePackages).mockReturnValue(
      createFilePackagesQueryMock({
        data: {
          file_packages: [filePackage, privateReadyPackage],
        },
      }),
    );

    try {
      render(<FilePackagesPage />);

      await user.click(
        screen.getByRole('button', { name: 'My packages list' }),
      );

      expect(screen.getAllByRole('link', { name: 'Download' })).toHaveLength(2);
      expect(screen.getAllByRole('button', { name: 'Copy link' })).toHaveLength(
        1,
      );

      await user.click(screen.getByRole('button', { name: 'Copy link' }));

      expect(writeTextMock).toHaveBeenCalledWith(filePackage.download_url);
      expect(requestUrlSpy).not.toHaveBeenCalled();
      expect(downloadSpy).not.toHaveBeenCalled();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(anchorClickSpy).not.toHaveBeenCalled();
      expect(await screen.findByText('Copied!')).toBeInTheDocument();
    } finally {
      requestUrlSpy.mockRestore();
      downloadSpy.mockRestore();
      anchorClickSpy.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it('uses textarea copy fallback on insecure contexts', async () => {
    const user = userEvent.setup();
    const execCommandMock = vi.fn().mockReturnValue(true);
    const originalExecCommand = document.execCommand;

    Object.defineProperty(window, 'isSecureContext', {
      value: false,
      configurable: true,
    });
    Object.defineProperty(document, 'execCommand', {
      value: execCommandMock,
      configurable: true,
    });

    try {
      render(<FilePackagesPage />);

      await user.click(
        screen.getByRole('button', { name: 'My packages list' }),
      );
      await user.click(screen.getByRole('button', { name: 'Copy link' }));

      expect(writeTextMock).not.toHaveBeenCalled();
      expect(execCommandMock).toHaveBeenCalledWith('copy');
      expect(await screen.findByText('Copied!')).toBeInTheDocument();
    } finally {
      Object.defineProperty(document, 'execCommand', {
        value: originalExecCommand,
        configurable: true,
      });
    }
  });

  it('toggles package visibility', async () => {
    const user = userEvent.setup();

    render(<FilePackagesPage />);

    await user.click(screen.getByRole('button', { name: 'My packages list' }));
    await user.click(screen.getByRole('button', { name: 'Make private' }));

    expect(toggleMutateMock).toHaveBeenCalledWith({
      filePackageId: filePackage.id,
      publicAccess: false,
    });
  });

  it('deletes a package after confirmation', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<FilePackagesPage />);

    await user.click(screen.getByRole('button', { name: 'My packages list' }));
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

    expect(confirmSpy).toHaveBeenCalledWith('Delete Launch files?');
    expect(deleteMutateMock).toHaveBeenCalledWith(filePackage.id);

    confirmSpy.mockRestore();
  });
});
