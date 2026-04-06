import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useSignIn } from '../../hooks/queries/auth/useSignIn';
import { toUiError } from '../../helpers/errors';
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

export function SignInPage() {
  const signIn = useSignIn();

  const uiError = signIn.error ? toUiError(signIn.error) : null;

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
    signIn.mutate(values);
  }

  return (
    <GuestOnly>
      <div className={pageClass}>
        <Card className="p-6 sm:p-8">
          <div className={headerClass}>
            <h1 className={titleClass}>Sign in</h1>
            <p className={subtitleClass}>Welcome back. Sign in to continue.</p>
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
              className="w-full"
            >
              {signIn.isPending ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
        </Card>
      </div>
    </GuestOnly>
  );
}
