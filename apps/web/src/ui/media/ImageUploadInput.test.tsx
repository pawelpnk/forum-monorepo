import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ImageUploadInput } from './ImageUploadInput';

const onFilesChange = vi.fn<(files: File[]) => void>();

function imageFile(name = 'image.jpg') {
  return new File(['image'], name, { type: 'image/jpeg' });
}

describe('ImageUploadInput', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('adds JPG and PNG files', async () => {
    const user = userEvent.setup();
    const jpeg = imageFile();
    const png = new File(['image'], 'image.png', { type: 'image/png' });

    render(
      <ImageUploadInput
        files={[]}
        inputId="images"
        maxCount={5}
        onFilesChange={onFilesChange}
      />,
    );

    await user.upload(screen.getByLabelText('Add images'), [jpeg, png]);

    expect(onFilesChange).toHaveBeenCalledWith([jpeg, png]);
  });

  it('rejects unsupported files', async () => {
    const user = userEvent.setup();
    const gif = new File(['image'], 'image.gif', { type: 'image/gif' });

    render(
      <ImageUploadInput
        files={[]}
        inputId="images"
        maxCount={5}
        onFilesChange={onFilesChange}
      />,
    );

    await user.upload(screen.getByLabelText('Add images'), gif);

    expect(onFilesChange).not.toHaveBeenCalled();
  });

  it('removes selected files', async () => {
    const user = userEvent.setup();
    const file = imageFile();

    render(
      <ImageUploadInput
        files={[file]}
        inputId="images"
        maxCount={5}
        onFilesChange={onFilesChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(onFilesChange).toHaveBeenCalledWith([]);
  });

  it('renders previews and revokes preview URLs on cleanup', () => {
    const file = imageFile();
    const createObjectURL = vi.fn<(file: File) => string>(() => 'blob:image');
    const revokeObjectURL = vi.fn<(url: string) => void>();
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL });

    const { unmount } = render(
      <ImageUploadInput
        files={[file]}
        inputId="images"
        maxCount={5}
        onFilesChange={onFilesChange}
      />,
    );

    expect(screen.getByAltText('image.jpg')).toHaveAttribute(
      'src',
      'blob:image',
    );

    unmount();

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:image');
  });

  it('limits selected files to max count', async () => {
    const user = userEvent.setup();
    const existing = imageFile('existing.jpg');
    const next = imageFile('next.jpg');
    const extra = imageFile('extra.jpg');

    render(
      <ImageUploadInput
        files={[existing]}
        inputId="images"
        maxCount={2}
        onFilesChange={onFilesChange}
      />,
    );

    await user.upload(screen.getByLabelText('Add images'), [next, extra]);

    expect(onFilesChange).toHaveBeenCalledWith([existing, next]);
  });

  it('renders an icon trigger without visible label text', () => {
    render(
      <ImageUploadInput
        files={[]}
        inputId="images"
        maxCount={3}
        variant="icon"
        onFilesChange={onFilesChange}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Add images' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Add images')).not.toBeInTheDocument();
  });

  it('opens the file input from the icon trigger', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ImageUploadInput
        files={[]}
        inputId="images"
        maxCount={3}
        variant="icon"
        onFilesChange={onFilesChange}
      />,
    );
    const input = getFileInput(container);
    const clickSpy = vi.spyOn(input, 'click');

    await user.click(screen.getByRole('button', { name: 'Add images' }));

    expect(clickSpy).toHaveBeenCalledOnce();
  });

  it('adds files through the icon variant and shows compact status', async () => {
    const user = userEvent.setup();
    const file = imageFile();
    const { container } = renderIconUploadHarness();

    await user.upload(getFileInput(container), file);

    expect(onFilesChange).toHaveBeenCalledWith([file]);
    expect(screen.getAllByText('1/3 images').length).toBeGreaterThan(0);
  });

  it('disables the icon trigger when disabled or full', () => {
    const { container, rerender } = render(
      <ImageUploadInput
        files={[]}
        inputId="images"
        maxCount={3}
        variant="icon"
        disabled
        onFilesChange={onFilesChange}
      />,
    );

    expect(screen.getByRole('button', { name: 'Add images' })).toBeDisabled();
    expect(getFileInput(container)).toBeDisabled();

    rerender(
      <ImageUploadInput
        files={[
          imageFile('one.jpg'),
          imageFile('two.jpg'),
          imageFile('three.jpg'),
        ]}
        inputId="images"
        maxCount={3}
        variant="icon"
        onFilesChange={onFilesChange}
      />,
    );

    expect(screen.getByRole('button', { name: 'Add images' })).toBeDisabled();
    expect(getFileInput(container)).toBeDisabled();
  });
});

function getFileInput(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');

  if (!input) {
    throw new Error('Expected file input to be rendered');
  }

  return input;
}

function renderIconUploadHarness() {
  function Harness() {
    const [files, setFiles] = useState<File[]>([]);

    function handleFilesChange(nextFiles: File[]) {
      onFilesChange(nextFiles);
      setFiles(nextFiles);
    }

    return (
      <ImageUploadInput
        files={files}
        inputId="images"
        maxCount={3}
        variant="icon"
        onFilesChange={handleFilesChange}
      />
    );
  }

  return render(<Harness />);
}
