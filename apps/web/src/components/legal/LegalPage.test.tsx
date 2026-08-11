import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LegalPage } from './LegalPage';
import { privacyDocuments, termsDocuments } from './legalDocuments';
import { useLegalContact } from '../../hooks/queries/legal/useLegalContact';

vi.mock('../../hooks/queries/legal/useLegalContact', () => ({
  useLegalContact: vi.fn(),
}));

const legalContact = {
  administrator_name: 'Demo Administrator',
  contact_email: 'legal@example.com',
};

describe('LegalPage', () => {
  beforeEach(() => {
    vi.mocked(useLegalContact).mockReturnValue({
      data: legalContact,
      error: null,
      isLoading: false,
    } as ReturnType<typeof useLegalContact>);
  });

  it('renders Terms in English and switches to Polish', async () => {
    const user = userEvent.setup();

    render(<LegalPage documents={termsDocuments} />);

    expect(
      screen.getByRole('heading', { name: 'Terms of Use' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Polish version prevails/i)).toBeInTheDocument();
    expect(
      screen.getByText('Administrator: Demo Administrator.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Contact: legal@example.com.')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '2. Application availability' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /continuous or uninterrupted availability is not guaranteed/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/disable the entire application or selected features/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /make the application available only to selected users/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /additional password or another access-control mechanism/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /downtime, limited functionality or incorrect operation/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/discontinue public access to the application/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Polski' }));

    expect(
      screen.getByRole('heading', { name: 'Regulamin korzystania' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/pierwszeństwo ma wersja polska/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Kontakt: legal@example.com.')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '2. Dostępność aplikacji' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/ograniczyć dostęp do aplikacji lub jej części/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /udostępniać aplikację wyłącznie wybranym użytkownikom/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /dodatkowym hasłem lub innym mechanizmem kontroli dostępu/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /czasową niedostępność, ograniczenia lub nieprawidłowe działanie/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/zakończyć publiczne udostępnianie aplikacji/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Polski' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('renders Privacy in English and switches to Polish', async () => {
    const user = userEvent.setup();

    render(<LegalPage documents={privacyDocuments} />);

    expect(
      screen.getByRole('heading', { name: 'Privacy Policy' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/encrypted refresh_token cookie/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Contact for privacy and removal requests: legal@example.com.',
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Polski' }));

    expect(
      screen.getByRole('heading', { name: 'Polityka prywatności' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Pole wyboru przy rejestracji nie jest zgodą RODO/i),
    ).toBeInTheDocument();
  });
});
