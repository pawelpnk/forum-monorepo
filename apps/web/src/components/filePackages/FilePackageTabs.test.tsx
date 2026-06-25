import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FilePackageTabs } from './FilePackageTabs';

describe('FilePackageTabs', () => {
  it('renders the active panel state', () => {
    render(<FilePackageTabs activePanel="upload" onChange={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: 'Upload new package' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: 'My packages list' }),
    ).toHaveAttribute('aria-pressed', 'false');
  });

  it('calls onChange with the selected panel', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<FilePackageTabs activePanel="upload" onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: 'My packages list' }));

    expect(onChange).toHaveBeenCalledWith('list');
  });
});
