import { zodResolver } from '@hookform/resolvers/zod';
import type { ChangeEvent, FormEvent } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSignIn } from '../../hooks/queries/auth/useSignIn';
import { useVerifyTwoFactor } from '../../hooks/queries/auth/useVerifyTwoFactor';
import { useResendTwoFactor } from '../../hooks/queries/auth/useResendTwoFactor';
import { useTwoFactorDemoEmails } from '../../hooks/queries/auth/useTwoFactorDemoEmails';
import { ErrorState } from '../../ui/feedback/ErrorState';
import {
  signInSchema,
  type SignInFormValues,
} from '../../features/auth/schemas';
import { GuestOnly } from '../../ui/auth/GuestOnly';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import { Card } from '../../ui/primitives/card/Card';
import { isTwoFactorResponse } from '../../utils/auth/isTwoFactorResponse';
import { TwoFactorDemoMailbox } from './TwoFactorDemoMailbox';
import {
  pageClass,
  headerClass,
  titleClass,
  subtitleClass,
  errorWrapperClass,
  formClass,
  fieldClass,
  labelClass,
  fieldErrorClass,
  cardClass,
  submitButtonClass,
  secondaryActionsClass,
  helperTextClass,
} from '../../styles/auth/SignInPage';

export function SignInPage() {
  const signIn = useSignIn();
  const verifyTwoFactor = useVerifyTwoFactor();
  const resendTwoFactor = useResendTwoFactor();
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [challengeExpiresAt, setChallengeExpiresAt] = useState<string | null>(
    null,
  );
  const [verificationCode, setVerificationCode] = useState('');
  const [showDemoMailbox, setShowDemoMailbox] = useState(false);
  const pendingDemoEmails = useTwoFactorDemoEmails(
    showDemoMailbox ? challengeToken : null,
  );
  const isTwoFactorStep = challengeToken !== null;
  const error =
    signIn.error ??
    verifyTwoFactor.error ??
    resendTwoFactor.error ??
    (showDemoMailbox ? pendingDemoEmails.error : null);
  const verificationDisabled =
    verifyTwoFactor.isPending || verificationCode.trim().length === 0;
  const verifyButtonLabel = verifyTwoFactor.isPending
    ? 'Verifying...'
    : 'Verify';
  const resendButtonLabel = resendTwoFactor.isPending
    ? 'Sending...'
    : 'Resend code';
  const demoMailboxButtonLabel = showDemoMailbox
    ? 'Hide demo mailbox'
    : 'Open demo mailbox';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  function onSubmit(values: SignInFormValues) {
    signIn.mutate(values, {
      onSuccess: (data) => {
        if (!isTwoFactorResponse(data)) return;

        setChallengeToken(data.challenge_token);
        setChallengeExpiresAt(data.expires_at);
        setVerificationCode('');
        setShowDemoMailbox(false);
      },
    });
  }

  function onVerifySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challengeToken) return;

    verifyTwoFactor.mutate(
      {
        challengeToken,
        code: verificationCode,
      },
      {
        onSuccess: clearTwoFactorChallenge,
      },
    );
  }

  function resendCode() {
    if (!challengeToken) return;

    resendTwoFactor.mutate(
      { challengeToken },
      {
        onSuccess: (data) => {
          setChallengeExpiresAt(data.expires_at);
          if (showDemoMailbox) {
            void pendingDemoEmails.refetch();
          }
        },
      },
    );
  }

  function clearTwoFactorChallenge() {
    setChallengeToken(null);
    setChallengeExpiresAt(null);
    setVerificationCode('');
    setShowDemoMailbox(false);
  }

  function toggleDemoMailbox() {
    setShowDemoMailbox((current) => !current);
  }

  function changeVerificationCode(event: ChangeEvent<HTMLInputElement>) {
    setVerificationCode(event.target.value);
  }

  return (
    <GuestOnly>
      <div className={pageClass}>
        <Card className={cardClass}>
          <div className={headerClass}>
            <h1 className={titleClass}>Sign in</h1>
            <p className={subtitleClass}>Welcome back. Sign in to continue.</p>
          </div>

          {error && (
            <div className={errorWrapperClass}>
              <ErrorState error={error} />
            </div>
          )}

          {isTwoFactorStep ? (
            <form onSubmit={onVerifySubmit} className={formClass}>
              <p className={helperTextClass}>
                Enter the 6-digit code from your demo mailbox.
              </p>
              {challengeExpiresAt && (
                <p className={helperTextClass}>
                  Code expires at{' '}
                  {new Date(challengeExpiresAt).toLocaleString()}
                </p>
              )}

              <div className={fieldClass}>
                <label htmlFor="two-factor-code" className={labelClass}>
                  Verification code
                </label>
                <Input
                  id="two-factor-code"
                  inputMode="numeric"
                  maxLength={6}
                  value={verificationCode}
                  disabled={verifyTwoFactor.isPending}
                  onChange={changeVerificationCode}
                />
              </div>

              <Button
                type="submit"
                disabled={verificationDisabled}
                className={submitButtonClass}
              >
                {verifyButtonLabel}
              </Button>

              <div className={secondaryActionsClass}>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={resendTwoFactor.isPending}
                  onClick={resendCode}
                >
                  {resendButtonLabel}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={toggleDemoMailbox}
                >
                  {demoMailboxButtonLabel}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={clearTwoFactorChallenge}
                >
                  Cancel
                </Button>
              </div>

              {showDemoMailbox && (
                <TwoFactorDemoMailbox pendingDemoEmails={pendingDemoEmails} />
              )}
            </form>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className={formClass}>
              <div className={fieldClass}>
                <label htmlFor="email" className={labelClass}>
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  disabled={signIn.isPending}
                  {...register('email')}
                />
                {errors.email && (
                  <p className={fieldErrorClass}>{errors.email.message}</p>
                )}
              </div>

              <div className={fieldClass}>
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>
                <Input
                  id="password"
                  type="password"
                  disabled={signIn.isPending}
                  {...register('password')}
                />
                {errors.password && (
                  <p className={fieldErrorClass}>{errors.password.message}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={signIn.isPending}
                className={submitButtonClass}
              >
                {signIn.isPending ? 'Signing in...' : 'Sign in'}
              </Button>

              {/* Password reset is intentionally disabled in demo mailbox mode.
                  It requires a real email inbox ownership guarantee and should be re-enabled only with real SMTP delivery. */}
            </form>
          )}
        </Card>
      </div>
    </GuestOnly>
  );
}
