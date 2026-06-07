import type { User } from '@forum/shared';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useStartEmailTwoFactor } from '../../hooks/queries/account/useStartEmailTwoFactor';
import { useConfirmEmailTwoFactor } from '../../hooks/queries/account/useConfirmEmailTwoFactor';
import { useDisableEmailTwoFactor } from '../../hooks/queries/account/useDisableEmailTwoFactor';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import { ErrorState } from '../../ui/feedback/ErrorState';

type Props = {
  user: User;
};

const cardClass =
  'space-y-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900';
const headerClass = 'flex flex-wrap items-start justify-between gap-3';
const titleClass = 'text-base font-semibold text-zinc-950 dark:text-zinc-50';
const descriptionClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const enabledBadgeClass =
  'rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200';
const disabledBadgeClass =
  'rounded-full bg-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';
const formClass = 'space-y-3';
const fieldClass = 'space-y-1.5';
const labelClass = 'block text-sm font-medium text-zinc-800 dark:text-zinc-200';
const actionsClass = 'flex flex-wrap gap-2';

export function EmailTwoFactorSettingsCard({ user }: Props) {
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [challengeExpiresAt, setChallengeExpiresAt] = useState<string | null>(
    null,
  );
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const startEmailTwoFactor = useStartEmailTwoFactor();
  const confirmEmailTwoFactor = useConfirmEmailTwoFactor();
  const disableEmailTwoFactor = useDisableEmailTwoFactor();
  const error =
    startEmailTwoFactor.error ??
    confirmEmailTwoFactor.error ??
    disableEmailTwoFactor.error;

  function startEnable() {
    startEmailTwoFactor.mutate(undefined, {
      onSuccess: (data) => {
        setChallengeToken(data.challenge_token);
        setChallengeExpiresAt(data.expires_at);
        setCode('');
      },
    });
  }

  function confirmEnable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challengeToken) return;

    confirmEmailTwoFactor.mutate(
      {
        challengeToken,
        code,
      },
      {
        onSuccess: () => {
          setChallengeToken(null);
          setChallengeExpiresAt(null);
          setCode('');
        },
      },
    );
  }

  function disable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    disableEmailTwoFactor.mutate(
      { password },
      {
        onSuccess: () => setPassword(''),
      },
    );
  }

  return (
    <section className={cardClass}>
      <div className={headerClass}>
        <div>
          <h2 className={titleClass}>Email 2FA</h2>
          <p className={descriptionClass}>
            Use a 6-digit code delivered to your demo mailbox when signing in.
          </p>
        </div>
        <span
          className={
            user.email_two_factor_enabled
              ? enabledBadgeClass
              : disabledBadgeClass
          }
        >
          {user.email_two_factor_enabled ? 'Enabled' : 'Disabled'}
        </span>
      </div>

      {error && <ErrorState error={error} />}

      {!user.email_two_factor_enabled && (
        <>
          <div className={actionsClass}>
            <Button
              size="sm"
              disabled={startEmailTwoFactor.isPending}
              onClick={startEnable}
            >
              {startEmailTwoFactor.isPending ? 'Sending code...' : 'Enable'}
            </Button>
          </div>

          {challengeToken && (
            <form className={formClass} onSubmit={confirmEnable}>
              <p className={descriptionClass}>
                Enter the code from your demo mailbox.
              </p>
              {challengeExpiresAt && (
                <p className={descriptionClass}>
                  Code expires at{' '}
                  {new Date(challengeExpiresAt).toLocaleString()}
                </p>
              )}
              <div className={fieldClass}>
                <label
                  htmlFor="enable-email-two-factor-code"
                  className={labelClass}
                >
                  Verification code
                </label>
                <Input
                  id="enable-email-two-factor-code"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  disabled={confirmEmailTwoFactor.isPending}
                  onChange={(event) => setCode(event.target.value)}
                />
              </div>
              <Button
                size="sm"
                type="submit"
                disabled={confirmEmailTwoFactor.isPending || code.trim() === ''}
              >
                {confirmEmailTwoFactor.isPending ? 'Confirming...' : 'Confirm'}
              </Button>
            </form>
          )}
        </>
      )}

      {user.email_two_factor_enabled && (
        <form className={formClass} onSubmit={disable}>
          <div className={fieldClass}>
            <label
              htmlFor="disable-email-two-factor-password"
              className={labelClass}
            >
              Current password
            </label>
            <Input
              id="disable-email-two-factor-password"
              type="password"
              value={password}
              disabled={disableEmailTwoFactor.isPending}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <Button
            size="sm"
            type="submit"
            variant="secondary"
            disabled={disableEmailTwoFactor.isPending || password.trim() === ''}
          >
            {disableEmailTwoFactor.isPending ? 'Disabling...' : 'Disable'}
          </Button>
        </form>
      )}
    </section>
  );
}
