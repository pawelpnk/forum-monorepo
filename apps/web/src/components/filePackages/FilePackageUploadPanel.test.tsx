import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FormEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FilePackageUploadPanel } from './FilePackageUploadPanel';

const file = new File(['alpha'], 'alpha.txt', {
  type: 'text/plain',
  lastModified: 123,
});

function renderPanel(
  overrides: Partial<Parameters<typeof FilePackageUploadPanel>[0]> = {},
) {
  const props = {
    files: [file],
    formErrors: {},
    isPending: false,
    name: 'Launch files',
    password: 'secret',
    publicAccess: true,
    totalSelectedSize: file.size,
    onFilesSelected: vi.fn(),
    onNameChange: vi.fn(),
    onPasswordChange: vi.fn(),
    onPublicAccessChange: vi.fn(),
    onRemoveFile: vi.fn(),
    onSubmit: vi.fn((event: FormEvent<HTMLFormElement>) =>
      event.preventDefault(),
    ),
    ...overrides,
  };

  render(<FilePackageUploadPanel {...props} />);

  return props;
}

describe('FilePackageUploadPanel', () => {
  it('renders form values, helper text, and selected files', () => {
    renderPanel();

    expect(screen.getByLabelText('Package name')).toHaveValue('Launch files');
    expect(screen.getByLabelText('Password')).toHaveValue('secret');
    expect(screen.getByText('1 selected - 5 B of 30 MB')).toBeInTheDocument();
    expect(
      screen.getByText('Leave blank to receive a generated password.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Public token link')).toBeInTheDocument();
    expect(screen.getByText('alpha.txt - 5 B')).toBeInTheDocument();
  });

  it('renders validation errors', () => {
    renderPanel({
      formErrors: {
        name: 'Name is required.',
        files: 'Select at least one file.',
        public_access: 'Choose public or private access.',
      },
    });

    expect(screen.getByText('Name is required.')).toBeInTheDocument();
    expect(screen.getByText('Select at least one file.')).toBeInTheDocument();
    expect(
      screen.getByText('Choose public or private access.'),
    ).toBeInTheDocument();
  });

  it('calls change and submit callbacks', async () => {
    const user = userEvent.setup();
    const nextFile = new File(['beta'], 'beta.txt');
    const props = renderPanel();

    fireEvent.change(screen.getByLabelText('Package name'), {
      target: { value: 'New files' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'new-secret' },
    });
    await user.upload(screen.getByLabelText('Files'), nextFile);
    await user.click(
      screen.getByLabelText('Anyone with the token link can download'),
    );
    await user.click(screen.getByRole('button', { name: 'Remove' }));
    await user.click(screen.getByRole('button', { name: 'Create package' }));

    expect(props.onNameChange).toHaveBeenCalledWith('New files');
    expect(props.onPasswordChange).toHaveBeenCalledWith('new-secret');
    expect(props.onFilesSelected).toHaveBeenCalled();
    expect(props.onPublicAccessChange).toHaveBeenCalledWith(false);
    expect(props.onRemoveFile).toHaveBeenCalledWith(file);
    expect(props.onSubmit).toHaveBeenCalled();
  });

  it('disables controls and renders pending submit text', () => {
    renderPanel({ isPending: true });

    expect(screen.getByLabelText('Package name')).toBeDisabled();
    expect(screen.getByLabelText('Files')).toBeDisabled();
    expect(screen.getByLabelText('Password')).toBeDisabled();
    expect(
      screen.getByLabelText('Anyone with the token link can download'),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Creating...' })).toBeDisabled();
  });
});
