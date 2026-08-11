import { LegalPage } from './LegalPage';
import { privacyDocuments } from './legalDocuments';

export function PrivacyPage() {
  return <LegalPage documents={privacyDocuments} />;
}
