import { Link, useParams } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import type {
  AdminUser,
  PostingRestrictionArea,
  RestrictionDurationOption,
  RestrictionKind,
  UserRestriction,
} from '@forum/shared';
import { useAdminUser } from '../../hooks/queries/admin/useAdminUser';
import { useCreateUserRestriction } from '../../hooks/queries/admin/useCreateUserRestriction';
import { useRevokeUserRestriction } from '../../hooks/queries/admin/useRevokeUserRestriction';
import { useAuth } from '../../ui/auth/useAuth';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';

const pageClass = 'space-y-6';

const backLinkClass =
  'text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400';

const headerClass = 'space-y-2';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'text-sm text-zinc-600 dark:text-zinc-400';

const gridClass = 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]';

const cardPaddingClass = 'p-5';

const sectionTitleClass =
  'text-base font-semibold text-zinc-950 dark:text-zinc-50';

const listClass = 'mt-4 space-y-3';

const restrictionItemClass =
  'rounded-xl border border-zinc-200 p-4 text-sm dark:border-zinc-800';

const restrictionHeaderClass = 'flex items-start justify-between gap-3';

const restrictionTitleClass = 'font-medium text-zinc-950 dark:text-zinc-50';

const mutedTextClass = 'text-sm text-zinc-600 dark:text-zinc-400';

const formClass = 'mt-4 space-y-4';

const fieldClass = 'space-y-1.5';

const labelClass = 'block text-sm font-medium text-zinc-800 dark:text-zinc-200';

const selectClass = `block w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none 
  transition focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-600`;

const textareaClass = `block min-h-24 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none 
  transition placeholder:text-zinc-500 focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 
  dark:text-zinc-100 dark:focus:border-zinc-600`;

const checkboxGroupClass = 'space-y-2';

const checkboxLabelClass =
  'flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300';

const checkboxClass = 'h-4 w-4 rounded border-zinc-300';

const errorWrapperClass = 'mt-4';

const actionsClass = 'flex justify-end';

const durations: Array<{ value: RestrictionDurationOption; label: string }> = [
  { value: '1_hour', label: '1 hour' },
  { value: '12_hours', label: '12 hours' },
  { value: '1_day', label: '1 day' },
  { value: '2_days', label: '2 days' },
  { value: '3_days', label: '3 days' },
  { value: '5_days', label: '5 days' },
  { value: '10_days', label: '10 days' },
  { value: '30_days', label: '30 days' },
  { value: '90_days', label: '90 days' },
  { value: '180_days', label: '180 days' },
  { value: '1_year', label: '1 year' },
  { value: '5_years', label: '5 years' },
  { value: 'permanent', label: 'Permanent' },
];

const postingAreas: Array<{ value: PostingRestrictionArea; label: string }> = [
  { value: 'forum', label: 'Forum' },
  { value: 'lounge', label: 'Lounge' },
  { value: 'messaging', label: 'Messaging' },
];

export function AdminUserDetailPage() {
  const params = useParams({ strict: false });
  const userId = userIdFromParams(params);
  const { user, status } = useAuth();
  const isAdmin = status === 'authenticated' && user?.role === 'admin';
  const adminUser = useAdminUser(userId, isAdmin);

  return (
    <AuthenticatedOnly>
      <section className={pageClass}>
        <Link to="/admin/users" className={backLinkClass}>
          Back to users
        </Link>

        {!isAdmin && (
          <EmptyState
            title="Admin access required"
            description="Only admins can manage user restrictions."
          />
        )}

        {isAdmin && userId === null && <EmptyState title="Invalid user id" />}

        {isAdmin && adminUser.error && <ErrorState error={adminUser.error} />}

        {isAdmin && adminUser.isLoading && (
          <Card className={cardPaddingClass}>
            <div className={mutedTextClass}>Loading user...</div>
          </Card>
        )}

        {isAdmin && adminUser.data && (
          <>
            <div className={headerClass}>
              <h1 className={titleClass}>{adminUser.data.user.username}</h1>
              <p className={subtitleClass}>
                {adminUser.data.user.email} · {adminUser.data.user.role}
              </p>
            </div>

            <div className={gridClass}>
              <RestrictionsList user={adminUser.data.user} />
              <RestrictionForm userId={adminUser.data.user.id} />
            </div>
          </>
        )}
      </section>
    </AuthenticatedOnly>
  );
}

type RestrictionsListProps = {
  user: AdminUser;
};

function RestrictionsList({ user }: RestrictionsListProps) {
  const revokeRestriction = useRevokeUserRestriction();
  const restrictions = user.restrictions ?? [];

  if (restrictions.length === 0) {
    return (
      <EmptyState
        title="No restrictions"
        description="This user has no moderation history yet."
      />
    );
  }

  return (
    <Card className={cardPaddingClass}>
      <h2 className={sectionTitleClass}>Restrictions</h2>
      <div className={listClass}>
        {restrictions.map((restriction) => (
          <article key={restriction.id} className={restrictionItemClass}>
            <div className={restrictionHeaderClass}>
              <div>
                <div className={restrictionTitleClass}>
                  {restriction.kind === 'login_ban'
                    ? 'Login ban'
                    : 'Posting ban'}
                </div>
                <div className={mutedTextClass}>
                  {restrictionSummary(restriction)}
                </div>
              </div>

              {restriction.revoked_at ? (
                <span className={mutedTextClass}>Revoked</span>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={revokeRestriction.isPending}
                  onClick={() =>
                    revokeRestriction.mutate({
                      userId: user.id,
                      restrictionId: restriction.id,
                    })
                  }
                >
                  Revoke
                </Button>
              )}
            </div>
            <p className={mutedTextClass}>
              {restriction.reason || 'No reason provided'}
            </p>
          </article>
        ))}
      </div>

      {revokeRestriction.error && (
        <div className={errorWrapperClass}>
          <ErrorState error={revokeRestriction.error} />
        </div>
      )}
    </Card>
  );
}

type RestrictionFormProps = {
  userId: number;
};

function RestrictionForm({ userId }: RestrictionFormProps) {
  const createRestriction = useCreateUserRestriction();
  const [kind, setKind] = useState<RestrictionKind>('posting_ban');
  const [duration, setDuration] = useState<RestrictionDurationOption>('1_day');
  const [reason, setReason] = useState('');
  const [blockedAreas, setBlockedAreas] = useState<PostingRestrictionArea[]>([
    'forum',
  ]);
  const submitDisabled =
    createRestriction.isPending ||
    (kind === 'posting_ban' && blockedAreas.length === 0);

  function toggleArea(area: PostingRestrictionArea) {
    setBlockedAreas((areas) =>
      areas.includes(area)
        ? areas.filter((selectedArea) => selectedArea !== area)
        : [...areas, area],
    );
  }

  function submitRestriction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    createRestriction.mutate(
      {
        userId,
        kind,
        reason,
        duration,
        blockedAreas: kind === 'posting_ban' ? blockedAreas : [],
      },
      {
        onSuccess: () => {
          setReason('');
          setBlockedAreas(['forum']);
        },
      },
    );
  }

  return (
    <Card className={cardPaddingClass}>
      <h2 className={sectionTitleClass}>Create restriction</h2>

      {createRestriction.error && (
        <div className={errorWrapperClass}>
          <ErrorState error={createRestriction.error} />
        </div>
      )}

      <form className={formClass} onSubmit={submitRestriction}>
        <div className={fieldClass}>
          <label htmlFor="restriction-kind" className={labelClass}>
            Kind
          </label>
          <select
            id="restriction-kind"
            className={selectClass}
            value={kind}
            disabled={createRestriction.isPending}
            onChange={(event) => setKind(event.target.value as RestrictionKind)}
          >
            <option value="login_ban">Login ban</option>
            <option value="posting_ban">Posting ban</option>
          </select>
        </div>

        <div className={fieldClass}>
          <label htmlFor="restriction-duration" className={labelClass}>
            Duration
          </label>
          <select
            id="restriction-duration"
            className={selectClass}
            value={duration}
            disabled={createRestriction.isPending}
            onChange={(event) =>
              setDuration(event.target.value as RestrictionDurationOption)
            }
          >
            {durations.map((durationOption) => (
              <option key={durationOption.value} value={durationOption.value}>
                {durationOption.label}
              </option>
            ))}
          </select>
        </div>

        {kind === 'posting_ban' && (
          <fieldset className={fieldClass}>
            <legend className={labelClass}>Blocked areas</legend>
            <div className={checkboxGroupClass}>
              {postingAreas.map((area) => (
                <label key={area.value} className={checkboxLabelClass}>
                  <input
                    type="checkbox"
                    className={checkboxClass}
                    checked={blockedAreas.includes(area.value)}
                    disabled={createRestriction.isPending}
                    onChange={() => toggleArea(area.value)}
                  />
                  {area.label}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className={fieldClass}>
          <label htmlFor="restriction-reason" className={labelClass}>
            Reason
          </label>
          <textarea
            id="restriction-reason"
            className={textareaClass}
            value={reason}
            disabled={createRestriction.isPending}
            onChange={(event) => setReason(event.target.value)}
          />
        </div>

        <div className={actionsClass}>
          <Button type="submit" disabled={submitDisabled}>
            {createRestriction.isPending ? 'Creating...' : 'Create restriction'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function userIdFromParams(params: Record<string, string | undefined>) {
  const value = Number(params.userId);

  return Number.isInteger(value) && value > 0 ? value : null;
}

function restrictionSummary(restriction: UserRestriction) {
  const status = restriction.active ? 'active' : 'inactive';
  const expiration = restriction.permanent
    ? 'permanent'
    : `until ${new Date(restriction.expires_at ?? '').toLocaleString()}`;
  const blockedAreas =
    restriction.blocked_areas.length > 0
      ? ` · ${restriction.blocked_areas.join(', ')}`
      : '';

  return `${status} · ${expiration}${blockedAreas}`;
}
