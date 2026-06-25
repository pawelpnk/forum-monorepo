import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SelectedFilesList } from './SelectedFilesList';

const file = new File(['alpha'], 'alpha.txt', {
  type: 'text/plain',
  lastModified: 123,
});

describe('SelectedFilesList', () => {
  it('renders selected files with formatted sizes', () => {
    render(
      <SelectedFilesList
        files={[file]}
        isPending={false}
        onRemoveFile={vi.fn()}
      />,
    );

    expect(screen.getByText('alpha.txt - 5 B')).toBeInTheDocument();
  });

  it('calls onRemoveFile with the selected file', async () => {
    const user = userEvent.setup();
    const onRemoveFile = vi.fn();

    render(
      <SelectedFilesList
        files={[file]}
        isPending={false}
        onRemoveFile={onRemoveFile}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(onRemoveFile).toHaveBeenCalledWith(file);
  });

  it('disables remove actions while pending', () => {
    render(
      <SelectedFilesList files={[file]} isPending onRemoveFile={vi.fn()} />,
    );

    expect(screen.getByRole('button', { name: 'Remove' })).toBeDisabled();
  });
});
