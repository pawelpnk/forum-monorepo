import { LegalPage } from './LegalPage';
import { termsDocuments } from './legalDocuments';

export function TermsPage() {
  return <LegalPage documents={termsDocuments} />;
}
