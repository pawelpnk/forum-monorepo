import { Link } from '@tanstack/react-router';
import { footerClass, innerClass, linkClass } from '../../styles/ui/Footer';

const TERMS_LABEL = 'Terms';
const PRIVACY_LABEL = 'Privacy';
const CONTACT_LABEL = 'Contact';
const SEPARATOR_LABEL = '·';
const LEGAL_NAVIGATION_LABEL = 'Legal navigation';

export function Footer() {
  return (
    <footer className={footerClass}>
      <nav className={innerClass} aria-label={LEGAL_NAVIGATION_LABEL}>
        <Link to="/terms" className={linkClass}>
          {TERMS_LABEL}
        </Link>
        <span aria-hidden="true">{SEPARATOR_LABEL}</span>
        <Link to="/privacy" className={linkClass}>
          {PRIVACY_LABEL}
        </Link>
        <span aria-hidden="true">{SEPARATOR_LABEL}</span>
        <Link to="/contact" className={linkClass}>
          {CONTACT_LABEL}
        </Link>
      </nav>
    </footer>
  );
}
