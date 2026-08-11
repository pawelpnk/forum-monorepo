import { useLegalContact } from '../../hooks/queries/legal/useLegalContact';
import {
  documentClass,
  eyebrowClass,
  headerClass,
  inlineLinkClass,
  introClass,
  pageClass,
  paragraphClass,
  titleClass,
} from '../../styles/legal/LegalPage';
import { ErrorState } from '../../ui/feedback/ErrorState';

const EYEBROW = 'Legal';
const TITLE = 'Contact';
const INTRO = 'How to reach the demo application administrator.';
const CONTACT_TEXT =
  'Use this address for questions about the demo application, privacy matters, ' +
  'and requests concerning submitted content.';
const ADMINISTRATOR_LABEL = 'Administrator:';
const LOADING_LEGAL_CONTACT_LABEL = 'Loading legal contact...';
const CONTACT_DETAILS_LABEL = 'Contact details';

export function ContactPage() {
  const legalContact = useLegalContact();
  const legalContactError = legalContact.error;
  const legalContactData = legalContact.data;
  const hasLegalContactError = legalContactError !== null;
  const hasLegalContactData = legalContactData !== undefined;
  const isLoadingLegalContact = legalContact.isLoading;
  const administratorName = legalContactData?.administrator_name ?? '';
  const contactEmail = legalContactData?.contact_email ?? '';
  const contactMailto = `mailto:${contactEmail}`;

  return (
    <article className={pageClass}>
      <header className={headerClass}>
        <p className={eyebrowClass}>{EYEBROW}</p>
        <h1 className={titleClass}>{TITLE}</h1>
        <p className={introClass}>{INTRO}</p>
      </header>

      {hasLegalContactError && <ErrorState error={legalContactError} />}
      {isLoadingLegalContact && (
        <section className={documentClass} aria-label={CONTACT_DETAILS_LABEL}>
          <p className={paragraphClass}>{LOADING_LEGAL_CONTACT_LABEL}</p>
        </section>
      )}
      {hasLegalContactData && (
        <section className={documentClass} aria-label={CONTACT_DETAILS_LABEL}>
          <p className={paragraphClass}>{CONTACT_TEXT}</p>
          <p className={paragraphClass}>
            {ADMINISTRATOR_LABEL} {administratorName}
          </p>
          <p className={paragraphClass}>
            <a href={contactMailto} className={inlineLinkClass}>
              {contactEmail}
            </a>
          </p>
        </section>
      )}
    </article>
  );
}
