import type { LegalContact } from '@forum/shared';
import {
  listClass,
  paragraphClass,
  sectionClass,
  sectionTitleClass,
} from '../../styles/legal/LegalPage';
import type { LegalSection } from './legalDocuments';

type Props = {
  section: LegalSection;
  legalContact: LegalContact;
};

export function LegalDocumentSection({ section, legalContact }: Props) {
  const paragraphs = section.paragraphs ?? [];
  const items = section.items ?? [];
  const hasItems = section.items !== undefined;

  return (
    <section className={sectionClass}>
      <h2 className={sectionTitleClass}>{section.title}</h2>
      {paragraphs.map((paragraph, index) => {
        const paragraphContent =
          typeof paragraph === 'function' ? paragraph(legalContact) : paragraph;

        return (
          <p key={`${section.title}-${index}`} className={paragraphClass}>
            {paragraphContent}
          </p>
        );
      })}
      {hasItems && (
        <ul className={listClass}>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
