import { Link } from '@tanstack/react-router';
import type { ApiError, ReactionDetails } from '@forum/shared';
import { Card } from '../../ui/primitives/card/Card';
import { ErrorState } from '../../ui/feedback/ErrorState';
import {
  overlayClass,
  panelClass,
  headerClass,
  titleClass,
  closeButtonClass,
  bodyClass,
  sectionClass,
  sectionTitleClass,
  listClass,
  userLinkClass,
  emptyClass,
  loadingClass,
} from '../../styles/reactions/ReactionDetailsModal';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  data: ReactionDetails | undefined;
  isLoading: boolean;
  error: ApiError | null;
};

export function ReactionDetailsModal({
  open,
  onClose,
  title,
  data,
  isLoading,
  error,
}: Props) {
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
            {title}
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
