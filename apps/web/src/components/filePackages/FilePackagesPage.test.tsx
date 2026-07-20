import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FilePackagesPage } from './FilePackagesPage';

vi.mock('../../ui/auth/AuthenticatedOnly', () => ({
  AuthenticatedOnly: ({ children }: { children: ReactNode }) => children,
}));

vi.mock('./FilePackageUploadPanel', () => ({
  FilePackageUploadPanel: ({
    onCreateStart,
    onCreated,
  }: {
    onCreateStart: () => void;
    onCreated: () => void;
  }) => (
    <div>
      <div>File package upload</div>
      <button type="button" onClick={onCreateStart}>
        Start create
      </button>
      <button type="button" onClick={onCreated}>
        Finish create
      </button>
    </div>
  ),
}));

vi.mock('./FilePackageList', () => ({
  FilePackageList: () => <div>File package list</div>,
}));

describe('FilePackagesPage', () => {
  it('renders the upload panel by default', () => {
    render(<FilePackagesPage />);

    expect(screen.getByText('Files')).toBeInTheDocument();
    expect(screen.getByText('File package upload')).toBeInTheDocument();
  });

  it('renders the file package list branch', async () => {
    const user = userEvent.setup();

    render(<FilePackagesPage />);

    await user.click(screen.getByRole('button', { name: 'My packages list' }));

    expect(screen.getByText('File package list')).toBeInTheDocument();
  });

  it('shows created notice and switches to list when upload is created', async () => {
    const user = userEvent.setup();

    render(<FilePackagesPage />);

    await user.click(screen.getByRole('button', { name: 'Finish create' }));

    expect(
      screen.getByText(
        'Your ZIP is being prepared. The password will be sent to your demo mailbox.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('File package list')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'My packages list' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('clears stale created notice when upload starts again', async () => {
    const user = userEvent.setup();

    render(<FilePackagesPage />);

    await user.click(screen.getByRole('button', { name: 'Finish create' }));
    await user.click(
      screen.getByRole('button', { name: 'Upload new package' }),
    );

    expect(
      screen.getByText(
        'Your ZIP is being prepared. The password will be sent to your demo mailbox.',
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Start create' }));

    expect(
      screen.queryByText(
        'Your ZIP is being prepared. The password will be sent to your demo mailbox.',
      ),
    ).not.toBeInTheDocument();
  });
});
