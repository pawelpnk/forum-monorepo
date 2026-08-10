import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLegalContact } from '../../hooks/queries/legal/useLegalContact';
import { ContactPage } from './ContactPage';

vi.mock('../../hooks/queries/legal/useLegalContact', () => ({
  useLegalContact: vi.fn(),
}));

const legalContact = {
  administrator_name: 'Demo Administrator',
  contact_email: 'legal@example.com',
};

describe('ContactPage', () => {
  beforeEach(() => {
    vi.mocked(useLegalContact).mockReturnValue({
      data: legalContact,
      error: null,
      isLoading: false,
    } as ReturnType<typeof useLegalContact>);
  });

  it('shows contact purpose and a visible copyable email link', () => {
    render(<ContactPage />);

    expect(
      screen.getByRole('heading', { name: 'Contact' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/questions about the demo application/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/privacy matters/i)).toBeInTheDocument();
    expect(
      screen.getByText(/requests concerning submitted content/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Administrator: Demo Administrator'),
    ).toBeInTheDocument();
    expect(screen.getByText('legal@example.com')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'legal@example.com' }),
    ).toHaveAttribute('href', 'mailto:legal@example.com');
  });
});
