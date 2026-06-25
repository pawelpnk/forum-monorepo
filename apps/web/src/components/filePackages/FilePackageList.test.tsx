import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  filePackage,
  processingFilePackage,
} from '../../hooks/queries/filePackages/filePackageHookTestFixtures';
import { FilePackageList } from './FilePackageList';

function renderList(
  overrides: Partial<Parameters<typeof FilePackageList>[0]> = {},
) {
  const props = {
    copiedPackageId: null,
    deletePending: false,
    filePackages: [filePackage, processingFilePackage],
    isLoading: false,
    togglePending: false,
    onCopyLink: vi.fn(),
    onDelete: vi.fn(),
    onDownload: vi.fn(),
    onToggleVisibility: vi.fn(),
    ...overrides,
  };

  render(<FilePackageList {...props} />);

  return props;
}

describe('FilePackageList', () => {
  it('renders loading state', () => {
    renderList({ isLoading: true });

    expect(screen.getByText('Loading packages...')).toBeInTheDocument();
  });

  it('renders empty state', () => {
    renderList({ filePackages: [] });

    expect(screen.getByText('No file packages yet')).toBeInTheDocument();
  });

  it('renders package cards', () => {
    renderList();

    expect(screen.getByText('Launch files')).toBeInTheDocument();
    expect(screen.getByText('Processing files')).toBeInTheDocument();
  });
});
