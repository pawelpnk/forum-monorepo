import { zodResolver } from '@hookform/resolvers/zod';
import type { SignInResponse } from '@forum/shared';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSignIn } from '../../hooks/queries/auth/useSignIn';
import { useVerifyTwoFactor } from '../../hooks/queries/auth/useVerifyTwoFactor';
import { useResendTwoFactor } from '../../hooks/queries/auth/useResendTwoFactor';
import { ErrorState } from '../../ui/feedback/ErrorState';
import {
  signInSchema,
  type SignInFormValues,
} from '../../features/auth/schemas';
import { GuestOnly } from '../../ui/auth/GuestOnly';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import { Card } from '../../ui/primitives/card/Card';

const pageClass = 'mx-auto w-full max-w-md';

const headerClass = 'mb-6';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const errorWrapperClass = 'mb-4';

const formClass = 'space-y-4';

const fieldClass = '';

const labelClass =
  'mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200';

const fieldErrorClass = 'mt-1.5 text-sm text-rose-500 dark:text-rose-400';

const cardClass = 'p-6 sm:p-8';

const submitButtonClass = 'w-full';

const secondaryActionsClass =
  'flex flex-wrap items-center justify-between gap-3';

const helperTextClass = 'text-sm text-zinc-600 dark:text-zinc-400';

export function SignInPage() {
  const signIn = useSignIn();
  const verifyTwoFactor = useVerifyTwoFactor();
  const resendTwoFactor = useResendTwoFactor();
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [challengeExpiresAt, setChallengeExpiresAt] = useState<string | null>(
    null,
  );
  const [verificationCode, setVerificationCode] = useState('');
  const isTwoFactorStep = challengeToken !== null;
  const error = signIn.error ?? verifyTwoFactor.error ?? resendTwoFactor.error;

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
      },
    });
  }

  function onVerifySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challengeToken) return;

    verifyTwoFactor.mutate({
      challengeToken,
      code: verificationCode,
    });
  }

  function resendCode() {
    if (!challengeToken) return;

    resendTwoFactor.mutate(
      { challengeToken },
      {
        onSuccess: (data) => {
          setChallengeExpiresAt(data.expires_at);
        },
      },
    );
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
                  onChange={(event) => setVerificationCode(event.target.value)}
                />
              </div>

              <Button
                type="submit"
                disabled={
                  verifyTwoFactor.isPending ||
                  verificationCode.trim().length === 0
                }
                className={submitButtonClass}
              >
                {verifyTwoFactor.isPending ? 'Verifying...' : 'Verify'}
              </Button>

              <div className={secondaryActionsClass}>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={resendTwoFactor.isPending}
                  onClick={resendCode}
                >
                  {resendTwoFactor.isPending ? 'Sending...' : 'Resend code'}
                </Button>
              </div>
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

function isTwoFactorResponse(
  data: SignInResponse,
): data is Extract<SignInResponse, { two_factor_required: true }> {
  return 'two_factor_required' in data;
}
