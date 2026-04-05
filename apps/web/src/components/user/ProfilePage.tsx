import { useAuth } from '../../app/auth/AuthContext';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { Card } from '../../ui/primitives/card/Card';

const pageClass = 'mx-auto w-full max-w-2xl';

const headerClass = 'mb-6';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass =
  'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const listClass = 'space-y-4';

const fieldCardClass =
  'rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950';

const labelClass =
  'text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-500';

const valueClass =
  'mt-1 text-zinc-900 dark:text-zinc-100';

export function ProfilePage() {
  const { user } = useAuth();

  return (
    <AuthenticatedOnly>
      <div className={pageClass}>
        <Card className="p-6 sm:p-8">
          <div className={headerClass}>
            <h1 className={titleClass}>Profile</h1>
            <p className={subtitleClass}>Your account details.</p>
          </div>

          {user && (
            <div className={listClass}>
              <div className={fieldCardClass}>
                <div className={labelClass}>Username</div>
                <div className={valueClass}>{user.username}</div>
              </div>

              <div className={fieldCardClass}>
                <div className={labelClass}>Email</div>
                <div className={valueClass}>{user.email}</div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </AuthenticatedOnly>
  );
}
