import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LegalDocumentSection } from './LegalDocumentSection';
import type { LegalSection } from './legalDocuments';

const legalContact = {
  administrator_name: 'Demo Administrator',
  contact_email: 'legal@example.com',
};

describe('LegalDocumentSection', () => {
  it('renders section title, paragraphs, dynamic legal contact text, and items', () => {
    const section: LegalSection = {
      title: 'Contact',
      paragraphs: [
        'Static legal text.',
        (contact) => `Contact: ${contact.contact_email}.`,
      ],
      items: ['First item', 'Second item'],
    };

    render(
      <LegalDocumentSection section={section} legalContact={legalContact} />,
    );

    expect(
      screen.getByRole('heading', { name: 'Contact' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Static legal text.')).toBeInTheDocument();
    expect(screen.getByText('Contact: legal@example.com.')).toBeInTheDocument();
    expect(screen.getByText('First item')).toBeInTheDocument();
    expect(screen.getByText('Second item')).toBeInTheDocument();
  });
});
