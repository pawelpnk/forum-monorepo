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

export function TwoFactorDemoMailbox({
  pendingDemoEmails,
}: TwoFactorDemoMailboxProps) {
  return (
    <section className={demoMailboxClass}>
      <h2 className={demoMailboxTitleClass}>Demo mailbox</h2>
      {pendingDemoEmails.isLoading && (
        <p className={helperTextClass}>Loading code email...</p>
      )}
      {!pendingDemoEmails.isLoading &&
        pendingDemoEmails.data?.demo_emails.length === 0 && (
          <p className={helperTextClass}>
            No code email is available for this challenge yet.
          </p>
        )}
      {pendingDemoEmails.data &&
        pendingDemoEmails.data.demo_emails.length > 0 && (
          <div className={demoEmailListClass}>
            {pendingDemoEmails.data.demo_emails.map((email) => (
              <article key={email.id} className={demoEmailItemClass}>
                <h3 className={demoEmailSubjectClass}>{email.subject}</h3>
                <p className={demoEmailMetaClass}>To {email.recipient_email}</p>
                <pre className={demoEmailBodyClass}>{email.body_text}</pre>
              </article>
            ))}
          </div>
        )}
    </section>
  );
}
