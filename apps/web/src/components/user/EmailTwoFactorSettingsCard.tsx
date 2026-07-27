import type { User } from '@forum/shared';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useStartEmailTwoFactor } from '../../hooks/queries/account/useStartEmailTwoFactor';
import { useConfirmEmailTwoFactor } from '../../hooks/queries/account/useConfirmEmailTwoFactor';
import { useDisableEmailTwoFactor } from '../../hooks/queries/account/useDisableEmailTwoFactor';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import { ErrorState } from '../../ui/feedback/ErrorState';
import {
  cardClass,
  headerClass,
  titleClass,
  descriptionClass,
  enabledBadgeClass,
  disabledBadgeClass,
  formClass,
  fieldClass,
  labelClass,
  actionsClass,
} from '../../styles/user/EmailTwoFactorSettingsCard';

type Props = {
  user: User;
};

const ENABLE_EMAIL_2FA_CODE_INPUT_ID = 'enable-email-two-factor-code';
const DISABLE_EMAIL_2FA_PASSWORD_INPUT_ID = 'disable-email-two-factor-password';
const VERIFICATION_CODE_MAX_LENGTH = 6;
const EMAIL_2FA_TITLE = 'Email 2FA';
const EMAIL_2FA_DESCRIPTION =
  'Use a 6-digit code delivered to your demo mailbox when signing in.';
const ENABLED_LABEL = 'Enabled';
const DISABLED_LABEL = 'Disabled';
const ENABLE_LABEL = 'Enable';
const SENDING_CODE_LABEL = 'Sending code...';
const CONFIRM_LABEL = 'Confirm';
const CONFIRMING_LABEL = 'Confirming...';
const DISABLE_LABEL = 'Disable';
const DISABLING_LABEL = 'Disabling...';
const VERIFICATION_CODE_LABEL = 'Verification code';
const CURRENT_PASSWORD_LABEL = 'Current password';
const CHALLENGE_INSTRUCTIONS = 'Enter the code from your demo mailbox.';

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
  const emailTwoFactorEnabled = user.email_two_factor_enabled;
  const startEnablePending = startEmailTwoFactor.isPending;
  const confirmEnablePending = confirmEmailTwoFactor.isPending;
  const disablePending = disableEmailTwoFactor.isPending;
  const trimmedCode = code.trim();
  const trimmedPassword = password.trim();
  const statusBadgeClassName = emailTwoFactorEnabled
    ? enabledBadgeClass
    : disabledBadgeClass;
  const statusLabel = emailTwoFactorEnabled ? ENABLED_LABEL : DISABLED_LABEL;
  const startEnableLabel = startEnablePending
    ? SENDING_CODE_LABEL
    : ENABLE_LABEL;
  const confirmEnableLabel = confirmEnablePending
    ? CONFIRMING_LABEL
    : CONFIRM_LABEL;
  const disableLabel = disablePending ? DISABLING_LABEL : DISABLE_LABEL;
  const confirmEnableDisabled =
    confirmEnablePending || trimmedCode.length === 0;
  const disableDisabled = disablePending || trimmedPassword.length === 0;
  const challengeExpiryLabel = challengeExpiresAt
    ? `Code expires at ${new Date(challengeExpiresAt).toLocaleString()}`
    : null;

  function startEnable() {
    startEmailTwoFactor.mutate(undefined, {
      onSuccess: (data) => {
        setChallengeToken(data.challenge_token);
        setChallengeExpiresAt(data.expires_at);
        setCode('');
      },
    });
  }

  function clearChallenge() {
    setChallengeToken(null);
    setChallengeExpiresAt(null);
    setCode('');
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
        onSuccess: clearChallenge,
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

  function changeCode(event: ChangeEvent<HTMLInputElement>) {
    setCode(event.target.value);
  }

  function changePassword(event: ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value);
  }

  return (
    <section className={cardClass}>
      <div className={headerClass}>
        <div>
          <h2 className={titleClass}>{EMAIL_2FA_TITLE}</h2>
          <p className={descriptionClass}>{EMAIL_2FA_DESCRIPTION}</p>
        </div>
        <span className={statusBadgeClassName}>{statusLabel}</span>
      </div>

      {error && <ErrorState error={error} />}

      {!emailTwoFactorEnabled && (
        <>
          <div className={actionsClass}>
            <Button
              size="sm"
              disabled={startEnablePending}
              onClick={startEnable}
            >
              {startEnableLabel}
            </Button>
          </div>

          {challengeToken && (
            <form className={formClass} onSubmit={confirmEnable}>
              <p className={descriptionClass}>{CHALLENGE_INSTRUCTIONS}</p>
              {challengeExpiryLabel && (
                <p className={descriptionClass}>{challengeExpiryLabel}</p>
              )}
              <div className={fieldClass}>
                <label
                  htmlFor={ENABLE_EMAIL_2FA_CODE_INPUT_ID}
                  className={labelClass}
                >
                  {VERIFICATION_CODE_LABEL}
                </label>
                <Input
                  id={ENABLE_EMAIL_2FA_CODE_INPUT_ID}
                  inputMode="numeric"
                  maxLength={VERIFICATION_CODE_MAX_LENGTH}
                  value={code}
                  disabled={confirmEnablePending}
                  onChange={changeCode}
                />
              </div>
              <Button size="sm" type="submit" disabled={confirmEnableDisabled}>
                {confirmEnableLabel}
              </Button>
            </form>
          )}
        </>
      )}

      {emailTwoFactorEnabled && (
        <form className={formClass} onSubmit={disable}>
          <div className={fieldClass}>
            <label
              htmlFor={DISABLE_EMAIL_2FA_PASSWORD_INPUT_ID}
              className={labelClass}
            >
              {CURRENT_PASSWORD_LABEL}
            </label>
            <Input
              id={DISABLE_EMAIL_2FA_PASSWORD_INPUT_ID}
              type="password"
              value={password}
              disabled={disablePending}
              onChange={changePassword}
            />
          </div>
          <Button
            size="sm"
            type="submit"
            variant="secondary"
            disabled={disableDisabled}
          >
            {disableLabel}
          </Button>
        </form>
      )}
    </section>
  );
}
