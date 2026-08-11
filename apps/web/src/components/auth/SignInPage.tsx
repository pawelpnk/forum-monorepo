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
  demoNoticeClass,
} from '../../styles/auth/SignInPage';

const SIGN_IN_TITLE = 'Sign in';
const SIGN_IN_SUBTITLE = 'Welcome back. Sign in to continue.';
const DEMO_NOTICE_TEXT =
  'This is a demonstration environment. Use demo data only; accounts and content may be reset.';
const VERIFYING_LABEL = 'Verifying...';
const VERIFY_LABEL = 'Verify';
const SENDING_LABEL = 'Sending...';
const RESEND_CODE_LABEL = 'Resend code';
const HIDE_DEMO_MAILBOX_LABEL = 'Hide demo mailbox';
const OPEN_DEMO_MAILBOX_LABEL = 'Open demo mailbox';
const TWO_FACTOR_HELPER_TEXT = 'Enter the 6-digit code from your demo mailbox.';
const CODE_EXPIRES_AT_LABEL = 'Code expires at';
const TWO_FACTOR_CODE_INPUT_ID = 'two-factor-code';
const VERIFICATION_CODE_LABEL = 'Verification code';
const CANCEL_LABEL = 'Cancel';
const EMAIL_INPUT_ID = 'email';
const PASSWORD_INPUT_ID = 'password';
const EMAIL_LABEL = 'Email';
const PASSWORD_LABEL = 'Password';
const SIGNING_IN_LABEL = 'Signing in...';
const SIGN_IN_LABEL = 'Sign in';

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
  const demoEmailsChallengeToken = showDemoMailbox ? challengeToken : null;
  const pendingDemoEmails = useTwoFactorDemoEmails(demoEmailsChallengeToken);
  const isTwoFactorStep = challengeToken !== null;
  const showDemoNotice = !isTwoFactorStep;
  const showTwoFactorForm = isTwoFactorStep;
  const showSignInForm = !isTwoFactorStep;
  const isSignInPending = signIn.isPending;
  const isVerifyPending = verifyTwoFactor.isPending;
  const isResendPending = resendTwoFactor.isPending;
  const demoMailboxError = showDemoMailbox ? pendingDemoEmails.error : null;
  const error =
    signIn.error ??
    verifyTwoFactor.error ??
    resendTwoFactor.error ??
    demoMailboxError;
  const hasError = error !== null;
  const isVerificationCodeBlank = verificationCode.trim().length === 0;
  const verificationDisabled = isVerifyPending || isVerificationCodeBlank;
  const verifyButtonLabel = isVerifyPending ? VERIFYING_LABEL : VERIFY_LABEL;
  const resendButtonLabel = isResendPending ? SENDING_LABEL : RESEND_CODE_LABEL;
  const demoMailboxButtonLabel = showDemoMailbox
    ? HIDE_DEMO_MAILBOX_LABEL
    : OPEN_DEMO_MAILBOX_LABEL;
  const hasChallengeExpiry = Boolean(challengeExpiresAt);
  const formattedChallengeExpiry = challengeExpiresAt
    ? new Date(challengeExpiresAt).toLocaleString()
    : null;
  const signInButtonLabel = isSignInPending ? SIGNING_IN_LABEL : SIGN_IN_LABEL;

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
  const emailErrorMessage = errors.email?.message;
  const passwordErrorMessage = errors.password?.message;
  const hasEmailError = errors.email !== undefined;
  const hasPasswordError = errors.password !== undefined;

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
            <h1 className={titleClass}>{SIGN_IN_TITLE}</h1>
            <p className={subtitleClass}>{SIGN_IN_SUBTITLE}</p>
          </div>

          {showDemoNotice && (
            <p className={demoNoticeClass}>{DEMO_NOTICE_TEXT}</p>
          )}

          {hasError && (
            <div className={errorWrapperClass}>
              <ErrorState error={error} />
            </div>
          )}

          {showTwoFactorForm && (
            <form onSubmit={onVerifySubmit} className={formClass}>
              <p className={helperTextClass}>{TWO_FACTOR_HELPER_TEXT}</p>
              {hasChallengeExpiry && (
                <p className={helperTextClass}>
                  {CODE_EXPIRES_AT_LABEL} {formattedChallengeExpiry}
                </p>
              )}

              <div className={fieldClass}>
                <label
                  htmlFor={TWO_FACTOR_CODE_INPUT_ID}
                  className={labelClass}
                >
                  {VERIFICATION_CODE_LABEL}
                </label>
                <Input
                  id={TWO_FACTOR_CODE_INPUT_ID}
                  inputMode="numeric"
                  maxLength={6}
                  value={verificationCode}
                  disabled={isVerifyPending}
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
                  disabled={isResendPending}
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
                  {CANCEL_LABEL}
                </Button>
              </div>

              {showDemoMailbox && (
                <TwoFactorDemoMailbox pendingDemoEmails={pendingDemoEmails} />
              )}
            </form>
          )}

          {showSignInForm && (
            <form onSubmit={handleSubmit(onSubmit)} className={formClass}>
              <div className={fieldClass}>
                <label htmlFor={EMAIL_INPUT_ID} className={labelClass}>
                  {EMAIL_LABEL}
                </label>
                <Input
                  id={EMAIL_INPUT_ID}
                  type="email"
                  disabled={isSignInPending}
                  {...register('email')}
                />
                {hasEmailError && (
                  <p className={fieldErrorClass}>{emailErrorMessage}</p>
                )}
              </div>

              <div className={fieldClass}>
                <label htmlFor={PASSWORD_INPUT_ID} className={labelClass}>
                  {PASSWORD_LABEL}
                </label>
                <Input
                  id={PASSWORD_INPUT_ID}
                  type="password"
                  disabled={isSignInPending}
                  {...register('password')}
                />
                {hasPasswordError && (
                  <p className={fieldErrorClass}>{passwordErrorMessage}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isSignInPending}
                className={submitButtonClass}
              >
                {signInButtonLabel}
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
