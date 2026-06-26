import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { MouseEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { filePackage } from '../../hooks/queries/filePackages/filePackageHookTestFixtures';
import { FilePackageCard } from './FilePackageCard';

function renderCard(
  overrides: Partial<Parameters<typeof FilePackageCard>[0]> = {},
) {
  const props = {
    filePackage,
    copiedPackageId: null,
    deletePending: false,
    togglePending: false,
    onCopyLink: vi.fn(),
    onDelete: vi.fn(),
    onDownload: vi.fn((event: MouseEvent<HTMLAnchorElement>) =>
      event.preventDefault(),
    ),
    onToggleVisibility: vi.fn(),
    ...overrides,
  };

  render(<FilePackageCard {...props} />);

  return props;
}

describe('FilePackageCard', () => {
  it('renders package metadata, download, and public copy action', () => {
    renderCard();

    expect(screen.getByText('Launch files')).toBeInTheDocument();
    expect(screen.getByText('ready')).toBeInTheDocument();
    expect(screen.getByText('Public')).toBeInTheDocument();
    expect(screen.getByText('Created')).toBeInTheDocument();
    expect(screen.getByText('Downloads')).toBeInTheDocument();
    expect(screen.getByText('Last downloaded')).toBeInTheDocument();
    expect(screen.getByText('Archive')).toBeInTheDocument();
    expect(screen.getByText('Launch files.zip')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Download' })).toHaveAttribute(
      'href',
      filePackage.download_url,
    );
    expect(
      screen.getByRole('button', { name: 'Copy link' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy link' })).toHaveAttribute(
      'type',
      'button',
    );
  });

  it('calls action callbacks', async () => {
    const user = userEvent.setup();
    const props = renderCard();

    await user.click(screen.getByRole('link', { name: 'Download' }));
    await user.click(screen.getByRole('button', { name: 'Copy link' }));
    await user.click(screen.getByRole('button', { name: 'Make private' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(props.onDownload).toHaveBeenCalledWith(
      expect.any(Object),
      filePackage,
      filePackage.download_url,
    );
    expect(props.onCopyLink).toHaveBeenCalledWith(
      filePackage,
      filePackage.download_url,
    );
    expect(props.onToggleVisibility).toHaveBeenCalledWith(filePackage);
    expect(props.onDelete).toHaveBeenCalledWith(filePackage);
  });

  it('does not render copy link for private packages', () => {
    renderCard({
      filePackage: {
        ...filePackage,
        public_access: false,
      },
    });

    expect(
      screen.queryByRole('button', { name: 'Copy link' }),
    ).not.toBeInTheDocument();
  });

  it('hides download and copy actions until the package is ready', () => {
    renderCard({
      filePackage: {
        ...filePackage,
        status: 'processing',
      },
    });

    expect(
      screen.queryByRole('link', { name: 'Download' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Copy link' }),
    ).not.toBeInTheDocument();
  });

  it('renders copied feedback and failure message', () => {
    renderCard({
      copiedPackageId: filePackage.id,
      filePackage: {
        ...filePackage,
        failure_message: 'Archive failed',
      },
    });

    expect(screen.getByText('Copied!')).toBeInTheDocument();
    expect(screen.getByText('Archive failed')).toBeInTheDocument();
  });
});
