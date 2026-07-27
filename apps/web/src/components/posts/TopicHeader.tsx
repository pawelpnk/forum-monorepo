import type { Topic } from '@forum/shared';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useCreateSubscription } from '../../hooks/queries/subscriptions/useCreateSubscription';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Breadcrumbs } from '../../ui/navigation/Breadcrumbs';
import { Button } from '../../ui/primitives/button/Button';
import {
  breadcrumbsWrapperClass,
  titleClass,
  subtitleClass,
  topicNameClass,
  topicActionsClass,
} from '../../styles/posts/TopicHeader';

type Props = {
  categoryName: string;
  isAuthenticated: boolean;
  topic: Topic;
};

const CATEGORIES_BREADCRUMB_LABEL = 'Categories';
const POSTS_TITLE = 'Posts';
const SAVED_LABEL = 'Saved';
const SAVE_TOPIC_LABEL = 'Save topic';
const FOLLOWING_LABEL = 'Following';
const FOLLOW_TOPIC_LABEL = 'Follow topic';

export function TopicHeader({ categoryName, isAuthenticated, topic }: Props) {
  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();
  const createSubscription = useCreateSubscription();
  const deleteSubscription = useDeleteSubscription();

  const actionError =
    createBookmark.error ??
    deleteBookmark.error ??
    createSubscription.error ??
    deleteSubscription.error;
  const breadcrumbsItems = [
    { label: CATEGORIES_BREADCRUMB_LABEL, to: '/categories' },
    {
      label: categoryName,
      to: '/categories/$categoryId/topics',
      params: { categoryId: String(topic.category_id) },
    },
    { label: topic.title },
    { label: POSTS_TITLE },
  ];
  const topicBookmarkVariables = {
    bookmarkableType: 'Topic' as const,
    bookmarkableId: topic.id,
  };
  const topicSubscriptionVariables = {
    subscribableType: 'Topic' as const,
    subscribableId: topic.id,
  };
  const bookmarkPending = createBookmark.isPending || deleteBookmark.isPending;
  const subscriptionPending =
    createSubscription.isPending || deleteSubscription.isPending;
  const bookmarkLabel = topic.bookmarked ? SAVED_LABEL : SAVE_TOPIC_LABEL;
  const subscriptionLabel = topic.subscribed
    ? FOLLOWING_LABEL
    : FOLLOW_TOPIC_LABEL;

  function toggleTopicBookmark() {
    if (topic.bookmarked) {
      deleteBookmark.mutate(topicBookmarkVariables);
    } else {
      createBookmark.mutate(topicBookmarkVariables);
    }
  }

  function toggleTopicSubscription() {
    if (topic.subscribed) {
      deleteSubscription.mutate(topicSubscriptionVariables);
    } else {
      createSubscription.mutate(topicSubscriptionVariables);
    }
  }

  return (
    <>
      <div className={breadcrumbsWrapperClass}>
        <Breadcrumbs items={breadcrumbsItems} />
      </div>

      <div>
        <h1 className={titleClass}>{POSTS_TITLE}</h1>
        <p className={subtitleClass}>
          Reading discussion in{' '}
          <span className={topicNameClass}>{topic.title}</span>.
        </p>
      </div>

      {isAuthenticated && (
        <div className={topicActionsClass}>
          {topic.can_bookmark && (
            <Button
              variant="secondary"
              size="sm"
              onClick={toggleTopicBookmark}
              disabled={bookmarkPending}
            >
              {bookmarkLabel}
            </Button>
          )}

          {topic.can_subscribe && (
            <Button
              variant="secondary"
              size="sm"
              onClick={toggleTopicSubscription}
              disabled={subscriptionPending}
            >
              {subscriptionLabel}
            </Button>
          )}
        </div>
      )}

      {actionError && <ErrorState error={actionError} />}
    </>
  );
}
