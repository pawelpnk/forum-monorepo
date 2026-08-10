import { useState } from 'react';
import { joinClasses } from '../../helpers/joinClasses';
import { useLegalContact } from '../../hooks/queries/legal/useLegalContact';
import {
  activeLanguageButtonClass,
  documentClass,
  eyebrowClass,
  footerNoteClass,
  headerClass,
  introClass,
  languageButtonClass,
  languageSwitcherClass,
  pageClass,
  paragraphClass,
  titleClass,
} from '../../styles/legal/LegalPage';
import { ErrorState } from '../../ui/feedback/ErrorState';
import {
  legalLanguageLabels,
  type LegalDocument,
  type LegalLanguage,
} from './legalDocuments';
import { LegalDocumentSection } from './LegalDocumentSection';

type Props = {
  documents: Record<LegalLanguage, LegalDocument>;
};

const LANGUAGE_LABEL = 'Document language';
const LOADING_LEGAL_CONTACT_LABEL = 'Loading legal contact...';

export function LegalPage({ documents }: Props) {
  const legalContact = useLegalContact();
  const [language, setLanguage] = useState<LegalLanguage>('en');
  const document = documents[language];
  const isEnglishLanguage = language === 'en';
  const isPolishLanguage = language === 'pl';
  const legalContactError = legalContact.error;
  const legalContactData = legalContact.data;
  const hasLegalContactError = legalContactError !== null;
  const hasLegalContactData = legalContactData !== undefined;
  const isLoadingLegalContact = legalContact.isLoading;
  const englishLanguageButtonClass = joinClasses(
    languageButtonClass,
    isEnglishLanguage ? activeLanguageButtonClass : '',
  );
  const polishLanguageButtonClass = joinClasses(
    languageButtonClass,
    isPolishLanguage ? activeLanguageButtonClass : '',
  );

  return (
    <article className={pageClass}>
      <header className={headerClass}>
        <p className={eyebrowClass}>{document.eyebrow}</p>
        <h1 className={titleClass}>{document.title}</h1>
        <p className={introClass}>{document.intro}</p>
        <div className={languageSwitcherClass} aria-label={LANGUAGE_LABEL}>
          <button
            type="button"
            className={englishLanguageButtonClass}
            aria-pressed={isEnglishLanguage}
            onClick={() => setLanguage('en')}
          >
            {legalLanguageLabels.en}
          </button>
          <button
            type="button"
            className={polishLanguageButtonClass}
            aria-pressed={isPolishLanguage}
            onClick={() => setLanguage('pl')}
          >
            {legalLanguageLabels.pl}
          </button>
        </div>
      </header>

      {hasLegalContactError && <ErrorState error={legalContactError} />}
      {isLoadingLegalContact && (
        <div className={documentClass}>
          <p className={paragraphClass}>{LOADING_LEGAL_CONTACT_LABEL}</p>
        </div>
      )}
      {hasLegalContactData && (
        <div className={documentClass}>
          {document.sections.map((section) => (
            <LegalDocumentSection
              key={section.title}
              section={section}
              legalContact={legalContactData}
            />
          ))}
          <p className={footerNoteClass}>{document.languageNote}</p>
        </div>
      )}
    </article>
  );
}
