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
    { label: 'Categories', to: '/categories' },
    {
      label: categoryName,
      to: '/categories/$categoryId/topics',
      params: { categoryId: String(topic.category_id) },
    },
    { label: topic.title },
    { label: 'Posts' },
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
  const bookmarkLabel = topic.bookmarked ? 'Saved' : 'Save topic';
  const subscriptionLabel = topic.subscribed ? 'Following' : 'Follow topic';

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
        <h1 className={titleClass}>Posts</h1>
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
