import { zodResolver } from '@hookform/resolvers/zod';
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
} from '../../styles/auth/SignUpPage';

const SIGN_UP_TITLE = 'Sign up';
const SIGN_UP_SUBTITLE = 'Create your account to join the forum.';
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

  const signUpButtonLabel = signUp.isPending
    ? CREATING_ACCOUNT_LABEL
    : SIGN_UP_LABEL;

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
    },
  });

  function onSubmit(values: SignUpFormValues) {
    signUp.mutate({
      user: {
        email: values.email,
        username: values.username,
        password: values.password,
        password_confirmation: values.passwordConfirmation,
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

          {signUp.error && (
            <div className={errorWrapperClass}>
              <ErrorState error={signUp.error} />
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
                disabled={signUp.isPending}
                {...register('email')}
              />
              {errors.email && (
                <p className={fieldErrorClass}>{errors.email.message}</p>
              )}
            </div>

            <div className={fieldClass}>
              <label htmlFor={USERNAME_INPUT_ID} className={labelClass}>
                {USERNAME_LABEL}
              </label>
              <Input
                id={USERNAME_INPUT_ID}
                type="text"
                disabled={signUp.isPending}
                {...register('username')}
              />
              {errors.username && (
                <p className={fieldErrorClass}>{errors.username.message}</p>
              )}
            </div>

            <div className={fieldClass}>
              <label htmlFor={PASSWORD_INPUT_ID} className={labelClass}>
                {PASSWORD_LABEL}
              </label>
              <Input
                id={PASSWORD_INPUT_ID}
                type="password"
                disabled={signUp.isPending}
                {...register('password')}
              />
              {errors.password && (
                <p className={fieldErrorClass}>{errors.password.message}</p>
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
                disabled={signUp.isPending}
                {...register('passwordConfirmation')}
              />
              {errors.passwordConfirmation && (
                <p className={fieldErrorClass}>
                  {errors.passwordConfirmation.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={signUp.isPending}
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
