import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DemoEmailBodyText } from './DemoEmailBodyText';

describe('DemoEmailBodyText', () => {
  it('renders plain body lines split by newline', () => {
    render(
      <DemoEmailBodyText body={'Package: Launch files\nPassword: secret'} />,
    );

    expect(screen.getByText('Package: Launch files')).toBeInTheDocument();
    expect(screen.getByText('Password: secret')).toBeInTheDocument();
  });

  it('renders Download line as an external download link', () => {
    const downloadUrl = 'https://example.com/file.zip';

    render(<DemoEmailBodyText body={`Download: ${downloadUrl}`} />);

    const link = screen.getByRole('link', { name: 'Download package' });

    expect(link).toHaveAttribute('href', downloadUrl);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer');
  });

  it('does not render non-download lines as links', () => {
    render(
      <DemoEmailBodyText body="Download token: https://example.com/file.zip" />,
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
