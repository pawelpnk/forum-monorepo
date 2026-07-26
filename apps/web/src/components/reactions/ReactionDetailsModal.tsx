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

const REACTIONS_MODAL_TITLE_ID = 'reactions-modal-title';
const CLOSE_REACTIONS_MODAL_LABEL = 'Close reactions modal';
const CLOSE_REACTIONS_MODAL_TEXT = 'Close';
const LOADING_REACTIONS_LABEL = 'Loading reactions...';
const LIKES_SECTION_TITLE = 'Likes';
const DISLIKES_SECTION_TITLE = 'Dislikes';
const EMPTY_LIKES_LABEL = 'No likes yet.';
const EMPTY_DISLIKES_LABEL = 'No dislikes yet.';

export function ReactionDetailsModal({
  open,
  onClose,
  title,
  data,
  isLoading,
  error,
}: Props) {
  if (!open) return null;

  const showReactionSections = !isLoading && !error;
  const reactionSections = [
    {
      key: 'likes',
      title: LIKES_SECTION_TITLE,
      users: data?.likes ?? [],
      emptyLabel: EMPTY_LIKES_LABEL,
    },
    {
      key: 'dislikes',
      title: DISLIKES_SECTION_TITLE,
      users: data?.dislikes ?? [],
      emptyLabel: EMPTY_DISLIKES_LABEL,
    },
  ] as const;

  return (
    <div
      className={overlayClass}
      role="dialog"
      aria-modal="true"
      aria-labelledby={REACTIONS_MODAL_TITLE_ID}
    >
      <Card className={panelClass}>
        <div className={headerClass}>
          <h2 id={REACTIONS_MODAL_TITLE_ID} className={titleClass}>
            {title}
          </h2>
          <button
            type="button"
            aria-label={CLOSE_REACTIONS_MODAL_LABEL}
            className={closeButtonClass}
            onClick={onClose}
          >
            {CLOSE_REACTIONS_MODAL_TEXT}
          </button>
        </div>

        <div className={bodyClass}>
          {isLoading && (
            <p className={loadingClass}>{LOADING_REACTIONS_LABEL}</p>
          )}
          {error && <ErrorState error={error} />}

          {showReactionSections && (
            <>
              {reactionSections.map((section) => (
                <section key={section.key} className={sectionClass}>
                  <h3 className={sectionTitleClass}>{section.title}</h3>

                  {section.users.length > 0 ? (
                    <ul className={listClass}>
                      {section.users.map((user) => {
                        const userParams = { username: user.username };

                        return (
                          <li key={user.id}>
                            <Link
                              to="/users/$username"
                              params={userParams}
                              className={userLinkClass}
                            >
                              {user.username}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className={emptyClass}>{section.emptyLabel}</p>
                  )}
                </section>
              ))}
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
