import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useSignUp } from '../../hooks/queries/auth/useSignUp';
import { ErrorState } from '../../ui/feedback/ErrorState';
import {
  signUpSchema,
  type SignUpFormValues,
} from '../../features/auth/schemas';
import { GuestOnly } from '../../ui/auth/GuestOnly';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import { Card } from '../../ui/primitives/card/Card';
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
  noticeClass,
  noticeTitleClass,
  noticeTextClass,
  helperTextClass,
  checkboxFieldClass,
  checkboxInputClass,
  checkboxLabelClass,
  inlineLinkClass,
} from '../../styles/auth/SignUpPage';

const SIGN_UP_TITLE = 'Sign up';
const SIGN_UP_SUBTITLE = 'Create your account to join the forum.';
const DEMO_NOTICE_TITLE = 'Demo application';
const DEMO_NOTICE_TEXT =
  'This application is intended exclusively for use with fictional data. ' +
  'Registration requires a fictional email address in the example.com domain. ' +
  'Do not submit personal data or images of real living persons.';
const EMAIL_HELPER_TEXT =
  'Use a fictional address in the example.com domain, for example tester42@example.com.';
const PASSWORD_HELPER_TEXT =
  'For security, do not reuse a password that you use in other services.';
const TERMS_CHECKBOX_ID = 'termsAccepted';
const TERMS_CHECKBOX_TEXT_START = 'I accept the ';
const TERMS_LINK_LABEL = 'Terms of Use';
const PRIVACY_CHECKBOX_TEXT = ' and confirm that I have read the ';
const PRIVACY_LINK_LABEL = 'Privacy Policy';
const CHECKBOX_TEXT_END = '.';
const EMAIL_INPUT_ID = 'email';
const USERNAME_INPUT_ID = 'username';
const PASSWORD_INPUT_ID = 'password';
const PASSWORD_CONFIRMATION_INPUT_ID = 'passwordConfirmation';
const EMAIL_LABEL = 'Email';
const USERNAME_LABEL = 'Username';
const PASSWORD_LABEL = 'Password';
const CONFIRM_PASSWORD_LABEL = 'Confirm password';
const CREATING_ACCOUNT_LABEL = 'Creating account...';
const SIGN_UP_LABEL = 'Sign up';

export function SignUpPage() {
  const signUp = useSignUp();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: '',
      username: '',
      password: '',
      passwordConfirmation: '',
      termsAccepted: false,
    },
  });
  const isSignUpPending = signUp.isPending;
  const signUpError = signUp.error;
  const hasSignUpError = signUpError !== null;
  const emailErrorMessage = errors.email?.message;
  const usernameErrorMessage = errors.username?.message;
  const passwordErrorMessage = errors.password?.message;
  const passwordConfirmationErrorMessage = errors.passwordConfirmation?.message;
  const termsAcceptedErrorMessage = errors.termsAccepted?.message;
  const hasEmailError = errors.email !== undefined;
  const hasUsernameError = errors.username !== undefined;
  const hasPasswordError = errors.password !== undefined;
  const hasPasswordConfirmationError =
    errors.passwordConfirmation !== undefined;
  const hasTermsAcceptedError = errors.termsAccepted !== undefined;
  const signUpButtonLabel = isSignUpPending
    ? CREATING_ACCOUNT_LABEL
    : SIGN_UP_LABEL;

  function onSubmit(values: SignUpFormValues) {
    signUp.mutate({
      user: {
        email: values.email,
        username: values.username,
        password: values.password,
        password_confirmation: values.passwordConfirmation,
        terms_accepted: values.termsAccepted,
      },
    });
  }

  return (
    <GuestOnly>
      <div className={pageClass}>
        <Card className={cardClass}>
          <div className={headerClass}>
            <h1 className={titleClass}>{SIGN_UP_TITLE}</h1>
            <p className={subtitleClass}>{SIGN_UP_SUBTITLE}</p>
          </div>

          <section className={noticeClass} aria-label={DEMO_NOTICE_TITLE}>
            <p className={noticeTitleClass}>{DEMO_NOTICE_TITLE}</p>
            <p className={noticeTextClass}>{DEMO_NOTICE_TEXT}</p>
          </section>

          {hasSignUpError && (
            <div className={errorWrapperClass}>
              <ErrorState error={signUpError} />
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className={formClass}>
            <div className={fieldClass}>
              <label htmlFor={EMAIL_INPUT_ID} className={labelClass}>
                {EMAIL_LABEL}
              </label>
              <Input
                id={EMAIL_INPUT_ID}
                type="email"
                disabled={isSignUpPending}
                {...register('email')}
              />
              <p className={helperTextClass}>{EMAIL_HELPER_TEXT}</p>
              {hasEmailError && (
                <p className={fieldErrorClass}>{emailErrorMessage}</p>
              )}
            </div>

            <div className={fieldClass}>
              <label htmlFor={USERNAME_INPUT_ID} className={labelClass}>
                {USERNAME_LABEL}
              </label>
              <Input
                id={USERNAME_INPUT_ID}
                type="text"
                disabled={isSignUpPending}
                {...register('username')}
              />
              {hasUsernameError && (
                <p className={fieldErrorClass}>{usernameErrorMessage}</p>
              )}
            </div>

            <div className={fieldClass}>
              <label htmlFor={PASSWORD_INPUT_ID} className={labelClass}>
                {PASSWORD_LABEL}
              </label>
              <Input
                id={PASSWORD_INPUT_ID}
                type="password"
                disabled={isSignUpPending}
                {...register('password')}
              />
              <p className={helperTextClass}>{PASSWORD_HELPER_TEXT}</p>
              {hasPasswordError && (
                <p className={fieldErrorClass}>{passwordErrorMessage}</p>
              )}
            </div>

            <div className={fieldClass}>
              <label
                htmlFor={PASSWORD_CONFIRMATION_INPUT_ID}
                className={labelClass}
              >
                {CONFIRM_PASSWORD_LABEL}
              </label>
              <Input
                id={PASSWORD_CONFIRMATION_INPUT_ID}
                type="password"
                disabled={isSignUpPending}
                {...register('passwordConfirmation')}
              />
              {hasPasswordConfirmationError && (
                <p className={fieldErrorClass}>
                  {passwordConfirmationErrorMessage}
                </p>
              )}
            </div>

            <div className={fieldClass}>
              <div className={checkboxFieldClass}>
                <input
                  id={TERMS_CHECKBOX_ID}
                  type="checkbox"
                  disabled={isSignUpPending}
                  className={checkboxInputClass}
                  {...register('termsAccepted')}
                />
                <label
                  htmlFor={TERMS_CHECKBOX_ID}
                  className={checkboxLabelClass}
                >
                  {TERMS_CHECKBOX_TEXT_START}
                  <Link to="/terms" className={inlineLinkClass}>
                    {TERMS_LINK_LABEL}
                  </Link>
                  {PRIVACY_CHECKBOX_TEXT}
                  <Link to="/privacy" className={inlineLinkClass}>
                    {PRIVACY_LINK_LABEL}
                  </Link>
                  {CHECKBOX_TEXT_END}
                </label>
              </div>
              {hasTermsAcceptedError && (
                <p className={fieldErrorClass}>{termsAcceptedErrorMessage}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSignUpPending}
              className={submitButtonClass}
            >
              {signUpButtonLabel}
            </Button>
          </form>
        </Card>
      </div>
    </GuestOnly>
  );
}
