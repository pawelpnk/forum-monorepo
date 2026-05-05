import { Link } from '@tanstack/react-router';
import { Card } from '../../ui/primitives/card/Card';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { usePostReactionDetails } from '../../hooks/queries/posts/usePostReactionDetails';

type Props = {
  topicId: number;
  postId: number;
  open: boolean;
  onClose: () => void;
};

const overlayClass =
  'fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4';

const panelClass = 'w-full max-w-md p-6';

const headerClass = 'flex items-center justify-between gap-4';

const titleClass = 'text-lg font-semibold text-zinc-950 dark:text-zinc-50';

const closeButtonClass =
  'rounded-full border border-zinc-300 bg-white px-3 py-1 text-sm text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900';

const bodyClass = 'mt-5 space-y-5';

const sectionClass = 'space-y-2';

const sectionTitleClass =
  'text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400';

const listClass = 'space-y-2 text-sm text-zinc-800 dark:text-zinc-200';

const userLinkClass =
  'font-medium text-sky-700 transition hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200';

const emptyClass = 'text-sm text-zinc-500 dark:text-zinc-400';

const loadingClass = 'text-sm text-zinc-600 dark:text-zinc-300';

export function PostReactionDetailsModal({
  topicId,
  postId,
  open,
  onClose,
}: Props) {
  const { data, isLoading, error } = usePostReactionDetails(
    topicId,
    postId,
    open,
  );

  if (!open) return null;

  return (
    <div
      className={overlayClass}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reactions-modal-title"
    >
      <Card className={panelClass}>
        <div className={headerClass}>
          <h2 id="reactions-modal-title" className={titleClass}>
            Reactions
          </h2>
          <button
            type="button"
            aria-label="Close reactions modal"
            className={closeButtonClass}
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className={bodyClass}>
          {isLoading && <p className={loadingClass}>Loading reactions...</p>}
          {error && <ErrorState error={error} />}

          {!isLoading && !error && (
            <>
              <section className={sectionClass}>
                <h3 className={sectionTitleClass}>Likes</h3>
                {data?.likes.length ? (
                  <ul className={listClass}>
                    {data.likes.map((user) => (
                      <li key={user.id}>
                        <Link
                          to="/users/$username"
                          params={{ username: user.username }}
                          className={userLinkClass}
                        >
                          {user.username}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={emptyClass}>No likes yet.</p>
                )}
              </section>

              <section className={sectionClass}>
                <h3 className={sectionTitleClass}>Dislikes</h3>
                {data?.dislikes.length ? (
                  <ul className={listClass}>
                    {data.dislikes.map((user) => (
                      <li key={user.id}>
                        <Link
                          to="/users/$username"
                          params={{ username: user.username }}
                          className={userLinkClass}
                        >
                          {user.username}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={emptyClass}>No dislikes yet.</p>
                )}
              </section>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
