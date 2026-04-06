import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useSignUp } from '../../hooks/queries/auth/useSignUp';
import { toUiError } from '../../helpers/errors';
import { ErrorState } from '../../ui/feedback/ErrorState';
import {
  signUpSchema,
  type SignUpFormValues,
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

export function SignUpPage() {
  const signUp = useSignUp();

  const uiError = signUp.error ? toUiError(signUp.error) : null;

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
        <Card className="p-6 sm:p-8">
          <div className={headerClass}>
            <h1 className={titleClass}>Sign up</h1>
            <p className={subtitleClass}>
              Create your account to join the forum.
            </p>
          </div>

          {uiError && (
            <div className={errorWrapperClass}>
              <ErrorState error={uiError} />
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className={formClass}>
            <div className={fieldClass}>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <Input
                id="email"
                type="email"
                disabled={signUp.isPending}
                {...register('email')}
              />
              {errors.email && (
                <p className={fieldErrorClass}>{errors.email.message}</p>
              )}
            </div>

            <div className={fieldClass}>
              <label htmlFor="username" className={labelClass}>
                Username
              </label>
              <Input
                id="username"
                type="text"
                disabled={signUp.isPending}
                {...register('username')}
              />
              {errors.username && (
                <p className={fieldErrorClass}>{errors.username.message}</p>
              )}
            </div>

            <div className={fieldClass}>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>
              <Input
                id="password"
                type="password"
                disabled={signUp.isPending}
                {...register('password')}
              />
              {errors.password && (
                <p className={fieldErrorClass}>{errors.password.message}</p>
              )}
            </div>

            <div className={fieldClass}>
              <label htmlFor="passwordConfirmation" className={labelClass}>
                Confirm password
              </label>
              <Input
                id="passwordConfirmation"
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
              className="w-full"
            >
              {signUp.isPending ? 'Creating account...' : 'Sign up'}
            </Button>
          </form>
        </Card>
      </div>
    </GuestOnly>
  );
}
