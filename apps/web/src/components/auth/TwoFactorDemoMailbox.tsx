import type { useTwoFactorDemoEmails } from '../../hooks/queries/auth/useTwoFactorDemoEmails';
import {
  helperTextClass,
  demoMailboxClass,
  demoMailboxTitleClass,
  demoEmailListClass,
  demoEmailItemClass,
  demoEmailSubjectClass,
  demoEmailMetaClass,
  demoEmailBodyClass,
} from '../../styles/auth/SignInPage';

type TwoFactorDemoMailboxProps = {
  pendingDemoEmails: ReturnType<typeof useTwoFactorDemoEmails>;
};

const DEMO_MAILBOX_TITLE = 'Demo mailbox';
const LOADING_CODE_EMAIL_LABEL = 'Loading code email...';
const NO_CODE_EMAIL_MESSAGE =
  'No code email is available for this challenge yet.';
const EMAIL_RECIPIENT_PREFIX = 'To';

export function TwoFactorDemoMailbox({
  pendingDemoEmails,
}: TwoFactorDemoMailboxProps) {
  const demoEmails = pendingDemoEmails.data?.demo_emails ?? [];
  const hasDemoEmails = demoEmails.length > 0;
  const showEmptyMailbox =
    !pendingDemoEmails.isLoading &&
    pendingDemoEmails.data !== undefined &&
    !hasDemoEmails;
  const showDemoEmailList =
    pendingDemoEmails.data !== undefined && hasDemoEmails;

  return (
    <section className={demoMailboxClass}>
      <h2 className={demoMailboxTitleClass}>{DEMO_MAILBOX_TITLE}</h2>
      {pendingDemoEmails.isLoading && (
        <p className={helperTextClass}>{LOADING_CODE_EMAIL_LABEL}</p>
      )}
      {showEmptyMailbox && (
        <p className={helperTextClass}>{NO_CODE_EMAIL_MESSAGE}</p>
      )}
      {showDemoEmailList && (
        <div className={demoEmailListClass}>
          {demoEmails.map((email) => (
            <article key={email.id} className={demoEmailItemClass}>
              <h3 className={demoEmailSubjectClass}>{email.subject}</h3>
              <p className={demoEmailMetaClass}>
                {EMAIL_RECIPIENT_PREFIX} {email.recipient_email}
              </p>
              <pre className={demoEmailBodyClass}>{email.body_text}</pre>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
