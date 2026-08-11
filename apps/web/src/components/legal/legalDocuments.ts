import type { LegalContact } from '@forum/shared';

export type LegalLanguage = 'en' | 'pl';

export type LegalParagraph = string | ((legalContact: LegalContact) => string);

export type LegalSection = {
  title: string;
  paragraphs?: LegalParagraph[];
  items?: string[];
};

export type LegalDocument = {
  eyebrow: string;
  title: string;
  intro: string;
  sections: LegalSection[];
  languageNote: string;
};

export const legalLanguageLabels: Record<LegalLanguage, string> = {
  en: 'English',
  pl: 'Polski',
};

export const termsDocuments: Record<LegalLanguage, LegalDocument> = {
  en: {
    eyebrow: 'Legal',
    title: 'Terms of Use',
    intro: 'Concise rules for using this public demo forum.',
    sections: [
      {
        title: '1. Demo character',
        paragraphs: [
          'This application is a free, non-commercial demonstration and portfolio ' +
            'project. It is provided for testing and presentation purposes only.',
          'The application is not intended for storing important, production or ' +
            'long-term data. Demo accounts, content, uploads and other demo data ' +
            'may be reset or deleted at any time. Permanent persistence of demo ' +
            'data is not guaranteed.',
        ],
      },
      {
        title: '2. Application availability',
        paragraphs: [
          'The application is a demonstration project and continuous or uninterrupted ' +
            'availability is not guaranteed.',
          'Due to the demonstration nature of the project, the Administrator does ' +
            'not guarantee error-free operation of all features or continued ' +
            'availability of the application, user accounts or demo data.',
          'The Administrator may, at any time and without prior notice, temporarily ' +
            'or permanently:',
        ],
        items: [
          'disable the entire application or selected features',
          'restrict access to the application or any part of it',
          'make the application available only to selected users',
          'protect access to the application or any part of it with an additional ' +
            'password or another access-control mechanism',
          'perform maintenance, updates or changes that may temporarily cause ' +
            'downtime, limited functionality or incorrect operation',
          'discontinue public access to the application',
        ],
      },
      {
        title: '3. Fictional data requirement',
        paragraphs: [
          'The application is intended to be used only with fictional or demo data. ' +
            'Registration requires a fictional email address in the example.com domain.',
          'Users must not deliberately use account data, usernames, content or ' +
            'other application features to identify or impersonate a real living person.',
        ],
      },
      {
        title: '4. Personal data of living persons',
        paragraphs: [
          'Users must not knowingly submit personal data relating to real living ' +
            'persons. This rule applies to usernames and profiles, forum posts, ' +
            'replies, lounge content, polls, private messages, reports, uploaded ' +
            'files, avatars, images and other user-generated content.',
          'Users must not intentionally submit sensitive personal data concerning ' +
            'real living persons, such as information about health, political ' +
            'opinions, religion, biometrics, sexuality or similar sensitive matters.',
        ],
      },
      {
        title: '5. Deceased persons',
        paragraphs: [
          'The restriction relating specifically to personal data under GDPR ' +
            'concerns living persons. Factual discussion of a deceased historical ' +
            'or public person does not violate the fictional-data rule merely ' +
            'because that deceased person is identifiable.',
          'Content concerning deceased persons must still comply with applicable ' +
            'law and rights, including copyright and rights relating to submitted material.',
        ],
      },
      {
        title: '6. Images and files',
        paragraphs: [
          'Users must not upload images depicting identifiable real living persons. ' +
            'This GDPR/personal-data restriction does not apply merely because an ' +
            'image concerns a deceased person, but other laws and rights may still apply.',
          'Users must not upload files containing personal data of real living ' +
            'persons or other content prohibited by these Terms or by law.',
        ],
      },
      {
        title: '7. User content and moderation',
        paragraphs: [
          'Users are responsible for content they independently submit or upload. ' +
            'The Administrator does not create or pre-approve user content. To ' +
            'the extent permitted by applicable law, the Administrator is not ' +
            "responsible for information stored at a user's request.",
          'The Administrator may remove or disable access to content, uploaded ' +
            'files or demo accounts, restrict access, or block misuse of the ' +
            'demonstration environment when needed because of Terms violations, ' +
            'legal violations, abuse, security issues or other misuse.',
          'The Administrator does not promise continuous monitoring of all user ' +
            'content and does not implement automated personal-data scanning.',
        ],
      },
      {
        title: '8. Contact',
        paragraphs: [
          (legalContact) =>
            `Administrator: ${legalContact.administrator_name}.`,
          (legalContact) => `Contact: ${legalContact.contact_email}.`,
        ],
      },
    ],
    languageNote:
      'This document is available in Polish and English. In case of discrepancies ' +
      'between the language versions, the Polish version prevails.',
  },
  pl: {
    eyebrow: 'Dokument prawny',
    title: 'Regulamin korzystania',
    intro: 'Zwięzłe zasady korzystania z publicznego forum demonstracyjnego.',
    sections: [
      {
        title: '1. Charakter demonstracyjny',
        paragraphs: [
          'Aplikacja jest bezpłatnym, niekomercyjnym projektem demonstracyjnym ' +
            'i portfolio. Jest udostępniana wyłącznie do testów i prezentacji.',
          'Aplikacja nie służy do przechowywania ważnych, produkcyjnych ani ' +
            'długoterminowych danych. Konta demonstracyjne, treści, pliki i inne ' +
            'dane demo mogą zostać zresetowane lub usunięte w dowolnym momencie. ' +
            'Trwałe przechowywanie danych demo nie jest gwarantowane.',
        ],
      },
      {
        title: '2. Dostępność aplikacji',
        paragraphs: [
          'Aplikacja ma charakter demonstracyjny i nie jest objęta gwarancją ' +
            'ciągłej ani nieprzerwanej dostępności.',
          'Ze względu na demonstracyjny charakter projektu Administrator nie ' +
            'gwarantuje bezbłędnego działania wszystkich funkcji ani dalszej ' +
            'dostępności aplikacji, kont użytkowników lub danych demonstracyjnych.',
          'Administrator może w dowolnym momencie, bez wcześniejszego powiadomienia, ' +
            'czasowo lub trwale:',
        ],
        items: [
          'wyłączyć całą aplikację lub wybrane funkcje',
          'ograniczyć dostęp do aplikacji lub jej części',
          'udostępniać aplikację wyłącznie wybranym użytkownikom',
          'zabezpieczyć dostęp do aplikacji lub jej części dodatkowym hasłem ' +
            'lub innym mechanizmem kontroli dostępu',
          'prowadzić prace techniczne, aktualizacje lub zmiany mogące powodować ' +
            'czasową niedostępność, ograniczenia lub nieprawidłowe działanie',
          'zakończyć publiczne udostępnianie aplikacji',
        ],
      },
      {
        title: '3. Wymóg danych fikcyjnych',
        paragraphs: [
          'Aplikacja jest przeznaczona wyłącznie do używania z danymi fikcyjnymi ' +
            'lub demonstracyjnymi. Rejestracja wymaga fikcyjnego adresu e-mail ' +
            'w domenie example.com.',
          'Użytkownikom nie wolno celowo używać danych konta, nazw użytkownika, ' +
            'treści ani innych funkcji aplikacji do identyfikowania lub podszywania ' +
            'się pod rzeczywistą żyjącą osobę.',
        ],
      },
      {
        title: '4. Dane osobowe osób żyjących',
        paragraphs: [
          'Użytkownikom nie wolno świadomie przesyłać danych osobowych dotyczących ' +
            'rzeczywistych osób żyjących. Zasada ta dotyczy nazw użytkownika ' +
            'i profili, postów forum, odpowiedzi, treści lounge, ankiet, wiadomości ' +
            'prywatnych, zgłoszeń, przesyłanych plików, avatarów, obrazów i innych ' +
            'treści użytkownika.',
          'Użytkownikom nie wolno celowo przesyłać wrażliwych danych osobowych ' +
            'dotyczących rzeczywistych osób żyjących, takich jak informacje ' +
            'o zdrowiu, poglądach politycznych, religii, biometrii, seksualności ' +
            'lub podobnych wrażliwych sprawach.',
        ],
      },
      {
        title: '5. Osoby zmarłe',
        paragraphs: [
          'Ograniczenie odnoszące się konkretnie do danych osobowych na gruncie ' +
            'RODO dotyczy osób żyjących. Rzeczowa dyskusja o zmarłej osobie ' +
            'historycznej lub publicznej nie narusza wymogu danych fikcyjnych ' +
            'tylko dlatego, że taka osoba zmarła jest możliwa do zidentyfikowania.',
          'Treści dotyczące osób zmarłych nadal muszą być zgodne z obowiązującym ' +
            'prawem i prawami osób trzecich, w tym z prawem autorskim oraz prawami ' +
            'dotyczącymi przesyłanych materiałów.',
        ],
      },
      {
        title: '6. Obrazy i pliki',
        paragraphs: [
          'Użytkownikom nie wolno przesyłać obrazów przedstawiających ' +
            'identyfikowalne rzeczywiste osoby żyjące. To ograniczenie dotyczące ' +
            'RODO i danych osobowych nie ma zastosowania wyłącznie dlatego, że ' +
            'obraz dotyczy osoby zmarłej, ale inne przepisy i prawa mogą nadal ' +
            'mieć zastosowanie.',
          'Użytkownikom nie wolno przesyłać plików zawierających dane osobowe ' +
            'rzeczywistych osób żyjących ani innych treści zakazanych przez ' +
            'Regulamin lub prawo.',
        ],
      },
      {
        title: '7. Treści użytkowników i moderacja',
        paragraphs: [
          'Użytkownicy odpowiadają za treści, które samodzielnie przesyłają lub ' +
            'publikują. Administrator nie tworzy ani nie zatwierdza uprzednio ' +
            'treści użytkowników. W zakresie dopuszczalnym przez obowiązujące ' +
            'prawo Administrator nie odpowiada za informacje przechowywane na ' +
            'żądanie użytkownika.',
          'Administrator może usuwać albo blokować dostęp do treści, przesłanych ' +
            'plików lub kont demo, ograniczać dostęp albo blokować nadużycia ' +
            'środowiska demonstracyjnego, gdy jest to potrzebne z powodu naruszenia ' +
            'Regulaminu, naruszenia prawa, nadużyć, problemów bezpieczeństwa lub ' +
            'innego niewłaściwego użycia.',
          'Administrator nie obiecuje ciągłego monitorowania wszystkich treści ' +
            'użytkowników i nie wdraża automatycznego skanowania danych osobowych.',
        ],
      },
      {
        title: '8. Kontakt',
        paragraphs: [
          (legalContact) =>
            `Administrator: ${legalContact.administrator_name}.`,
          (legalContact) => `Kontakt: ${legalContact.contact_email}.`,
        ],
      },
    ],
    languageNote:
      'Dokument jest dostępny w języku polskim i angielskim. W przypadku ' +
      'rozbieżności pomiędzy wersjami językowymi pierwszeństwo ma wersja polska.',
  },
};

export const privacyDocuments: Record<LegalLanguage, LegalDocument> = {
  en: {
    eyebrow: 'Legal',
    title: 'Privacy Policy',
    intro: 'How this public demo forum handles information.',
    sections: [
      {
        title: '1. Nature of the project',
        paragraphs: [
          'This application is a free, non-commercial demonstration and portfolio ' +
            'project. It is intended exclusively for fictional or demo user-provided data.',
          'Registration technically requires an email address in the example.com ' +
            'domain. Real email delivery is not used; application emails are ' +
            'stored in the demo mailbox.',
        ],
      },
      {
        title: '2. Administrator and contact',
        paragraphs: [
          (legalContact) =>
            `Administrator: ${legalContact.administrator_name}.`,
          (legalContact) =>
            `Contact for privacy and removal requests: ${legalContact.contact_email}.`,
        ],
      },
      {
        title: '3. Categories of information',
        items: [
          'demo account information, such as username and fictional example.com email address',
          'authentication and security information, including password digests, ' +
            'session records and email 2FA challenge data',
          'content submitted through application functionality, including posts, ' +
            'messages, uploads, images, files, reports, reactions, follows, bookmarks, ' +
            'subscriptions, polls and game scores',
          'application activity necessary to provide forum functionality, such as ' +
            'read status, notifications and last activity indicators',
          'technical or network information processed for operation, diagnostics and security',
        ],
      },
      {
        title: '4. Real personal data submitted contrary to the Terms',
        paragraphs: [
          'The application is not intended for personal data of real living persons, ' +
            'and the Terms prohibit intentionally submitting such data.',
          'If personal data is nevertheless submitted contrary to the Terms, it may ' +
            'be processed temporarily as part of the submitted content until it is ' +
            'detected, reported, removed or otherwise handled. The Administrator ' +
            'may remove such content or account where appropriate.',
        ],
      },
      {
        title: '5. Deceased persons',
        paragraphs: [
          'GDPR does not apply to information relating solely to deceased persons. ' +
            'Copyright, personality-related protections, contractual duties or ' +
            'other laws may still apply to submitted material.',
        ],
      },
      {
        title: '6. Purposes and legal bases',
        items: [
          'account and authentication functionality, based on Article 6(1)(b) GDPR ' +
            'where processing is necessary to provide functionality requested by the user',
          'providing application and forum functionality, including storing and ' +
            'displaying user-requested demo content, based on Article 6(1)(b) GDPR ' +
            'where applicable',
          'moderation, Terms enforcement, security, abuse prevention, diagnostics ' +
            'and technical operation, based on Article 6(1)(f) GDPR where applicable',
          'responding to privacy or removal requests and complying with legal duties, ' +
            'based on Article 6(1)(c) GDPR where required',
        ],
        paragraphs: [
          'The registration checkbox is not GDPR consent. The application does not ' +
            'use personal data for marketing, advertising, profiling or analytics purposes.',
        ],
      },
      {
        title: '7. Hosting and recipients',
        paragraphs: [
          'The application is hosted on Mikr.us VPS infrastructure. Hosting and ' +
            'network infrastructure may technically process information necessary ' +
            'to provide the service.',
        ],
      },
      {
        title: '8. Retention and removal',
        paragraphs: [
          'Demo account and content data may remain while the demo environment ' +
            'exists and may be reset or deleted at any time. Data may be removed ' +
            'when an account or content is removed.',
          'Technical logs are retained only as long as reasonably necessary for ' +
            'operation, diagnostics and security according to the configured logging ' +
            'and rotation setup. Prohibited real personal data may be removed after ' +
            'detection or report. Some information may need to be retained where ' +
            'required by law or necessary for handling claims or security incidents.',
          'Self-service account deletion is not currently available. Requests ' +
            'concerning removal of personal data or content can be sent to the contact email.',
        ],
      },
      {
        title: '9. Cookies and local storage',
        paragraphs: [
          'The application uses an encrypted refresh_token cookie for authentication ' +
            'and session continuity. It is HttpOnly, Secure in production, SameSite=Lax ' +
            'and has a 30-day lifetime. It is a technical authentication mechanism, ' +
            'not advertising or analytics storage.',
          'The frontend uses localStorage only to remember the visual theme preference. ' +
            'No cookie banner is shown because the current implementation does not ' +
            'use advertising, marketing, profiling or analytics storage.',
        ],
      },
      {
        title: '10. Rights',
        paragraphs: [
          'Where GDPR applies, a person may have rights such as access, rectification, ' +
            'erasure, restriction, objection and portability where applicable. ' +
            'Requests are handled through the contact email.',
          'A person may lodge a complaint with the President of the Personal Data ' +
            'Protection Office (Prezes Urzędu Ochrony Danych Osobowych / Prezes UODO).',
        ],
      },
    ],
    languageNote:
      'This document is available in Polish and English. In case of discrepancies ' +
      'between the language versions, the Polish version prevails.',
  },
  pl: {
    eyebrow: 'Dokument prawny',
    title: 'Polityka prywatności',
    intro: 'Jak publiczne forum demonstracyjne obsługuje informacje.',
    sections: [
      {
        title: '1. Charakter projektu',
        paragraphs: [
          'Aplikacja jest bezpłatnym, niekomercyjnym projektem demonstracyjnym ' +
            'i portfolio. Jest przeznaczona wyłącznie do danych fikcyjnych lub ' +
            'demonstracyjnych podawanych przez użytkowników.',
          'Rejestracja technicznie wymaga adresu e-mail w domenie example.com. ' +
            'Rzeczywista wysyłka e-maili nie jest używana; wiadomości aplikacji ' +
            'są zapisywane w skrzynce demo.',
        ],
      },
      {
        title: '2. Administrator i kontakt',
        paragraphs: [
          (legalContact) =>
            `Administrator: ${legalContact.administrator_name}.`,
          (legalContact) =>
            `Kontakt w sprawach prywatności i usunięcia danych: ${legalContact.contact_email}.`,
        ],
      },
      {
        title: '3. Kategorie informacji',
        items: [
          'dane konta demo, takie jak nazwa użytkownika i fikcyjny adres e-mail ' +
            'w domenie example.com',
          'informacje związane z uwierzytelnianiem i bezpieczeństwem, w tym ' +
            'skróty haseł, dane sesji oraz dane techniczne związane z dwuetapowym ' +
            'uwierzytelnianiem e-mail',
          'treści przesyłane przez funkcje aplikacji, w tym posty, wiadomości, ' +
            'przesłane pliki, obrazy, zgłoszenia, reakcje, obserwacje, zakładki, ' +
            'subskrypcje, ankiety i wyniki gier',
          'aktywność aplikacji konieczna do zapewnienia funkcji forum, taka jak ' +
            'status przeczytania, powiadomienia i wskaźniki ostatniej aktywności',
          'informacje techniczne lub sieciowe przetwarzane na potrzeby działania, ' +
            'diagnostyki i bezpieczeństwa',
        ],
      },
      {
        title: '4. Rzeczywiste dane osobowe przesłane wbrew Regulaminowi',
        paragraphs: [
          'Aplikacja nie jest przeznaczona do danych osobowych rzeczywistych osób ' +
            'żyjących, a Regulamin zakazuje celowego przesyłania takich danych.',
          'Jeżeli mimo to dane osobowe zostaną przesłane wbrew Regulaminowi, mogą ' +
            'być tymczasowo przetwarzane jako część przesłanej treści do czasu ich ' +
            'wykrycia, zgłoszenia, usunięcia lub innego obsłużenia. Administrator ' +
            'może usunąć taką treść lub konto, gdy jest to właściwe.',
        ],
      },
      {
        title: '5. Osoby zmarłe',
        paragraphs: [
          'RODO nie ma zastosowania do informacji dotyczących wyłącznie osób ' +
            'zmarłych. Prawo autorskie, ochrona dóbr osobistych, obowiązki umowne ' +
            'lub inne przepisy nadal mogą mieć zastosowanie do przesłanych materiałów.',
        ],
      },
      {
        title: '6. Cele i podstawy prawne',
        items: [
          'obsługa konta i uwierzytelniania, na podstawie art. 6 ust. 1 lit. b ' +
            'RODO, gdy przetwarzanie jest niezbędne do zapewnienia funkcji żądanych ' +
            'przez użytkownika',
          'zapewnienie działania aplikacji i forum, w tym przechowywanie ' +
            'i wyświetlanie treści demo żądanych przez użytkownika, na podstawie ' +
            'art. 6 ust. 1 lit. b RODO, gdy ma zastosowanie',
          'moderacja, egzekwowanie Regulaminu, bezpieczeństwo, przeciwdziałanie ' +
            'nadużyciom, diagnostyka i obsługa techniczna, na podstawie art. 6 ' +
            'ust. 1 lit. f RODO, gdy ma zastosowanie',
          'odpowiadanie na żądania dotyczące prywatności lub usunięcia danych oraz ' +
            'wypełnianie obowiązków prawnych, na podstawie art. 6 ust. 1 lit. c ' +
            'RODO, gdy jest to wymagane',
        ],
        paragraphs: [
          'Pole wyboru przy rejestracji nie jest zgodą RODO. Aplikacja nie używa ' +
            'danych osobowych do marketingu, reklamy, profilowania ani analityki.',
        ],
      },
      {
        title: '7. Hosting i odbiorcy',
        paragraphs: [
          'Aplikacja jest hostowana na infrastrukturze VPS Mikr.us. Infrastruktura ' +
            'hostingowa i sieciowa może technicznie przetwarzać informacje konieczne ' +
            'do świadczenia usługi.',
        ],
      },
      {
        title: '8. Przechowywanie i usuwanie',
        paragraphs: [
          'Dane konta i treści demo mogą pozostawać w aplikacji tak długo, jak ' +
            'istnieje środowisko demonstracyjne, i mogą zostać zresetowane lub ' +
            'usunięte w dowolnym momencie. Dane mogą zostać usunięte po usunięciu ' +
            'konta lub treści.',
          'Logi techniczne są przechowywane tylko tak długo, jak jest to rozsądnie ' +
            'konieczne do działania, diagnostyki i bezpieczeństwa zgodnie ze ' +
            'skonfigurowanym logowaniem i rotacją. Zakazane rzeczywiste dane osobowe ' +
            'mogą zostać usunięte po wykryciu lub zgłoszeniu. Niektóre informacje ' +
            'mogą wymagać zachowania, gdy wymaga tego prawo albo jest to konieczne ' +
            'do obsługi roszczeń lub incydentów bezpieczeństwa.',
          'Samoobsługowe usunięcie konta nie jest obecnie dostępne. Żądania dotyczące ' +
            'usunięcia danych osobowych lub treści można wysłać na adres kontaktowy.',
        ],
      },
      {
        title: '9. Cookies i localStorage',
        paragraphs: [
          'Aplikacja używa zaszyfrowanego cookie refresh_token do uwierzytelniania ' +
            'i utrzymania sesji. Cookie jest HttpOnly, Secure w produkcji, SameSite=Lax ' +
            'i ma 30-dniowy czas życia. Jest to techniczny mechanizm uwierzytelniania, ' +
            'a nie mechanizm reklamy lub analityki.',
          'Frontend używa localStorage wyłącznie do zapamiętania preferencji motywu ' +
            'wizualnego. Baner cookie nie jest wyświetlany, ponieważ obecna implementacja ' +
            'nie używa przechowywania danych na potrzeby reklamy, marketingu, ' +
            'profilowania ani analityki.',
        ],
      },
      {
        title: '10. Prawa',
        paragraphs: [
          'Tam, gdzie RODO ma zastosowanie, osoba może mieć prawa takie jak dostęp, ' +
            'sprostowanie, usunięcie, ograniczenie przetwarzania, sprzeciw ' +
            'i przenoszenie danych, gdy ma zastosowanie. Żądania są obsługiwane ' +
            'przez adres kontaktowy.',
          'Osoba może wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych / ' +
            'Prezesa UODO.',
        ],
      },
    ],
    languageNote:
      'Dokument jest dostępny w języku polskim i angielskim. W przypadku ' +
      'rozbieżności pomiędzy wersjami językowymi pierwszeństwo ma wersja polska.',
  },
};
