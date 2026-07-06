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

  function toggleTopicBookmark() {
    const variables = {
      bookmarkableType: 'Topic' as const,
      bookmarkableId: topic.id,
    };

    if (topic.bookmarked) {
      deleteBookmark.mutate(variables);
    } else {
      createBookmark.mutate(variables);
    }
  }

  function toggleTopicSubscription() {
    const variables = {
      subscribableType: 'Topic' as const,
      subscribableId: topic.id,
    };

    if (topic.subscribed) {
      deleteSubscription.mutate(variables);
    } else {
      createSubscription.mutate(variables);
    }
  }

  return (
    <>
      <div className={breadcrumbsWrapperClass}>
        <Breadcrumbs
          items={[
            { label: 'Categories', to: '/categories' },
            {
              label: categoryName,
              to: '/categories/$categoryId/topics',
              params: { categoryId: String(topic.category_id) },
            },
            { label: topic.title },
            { label: 'Posts' },
          ]}
        />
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
              disabled={createBookmark.isPending || deleteBookmark.isPending}
            >
              {topic.bookmarked ? 'Saved' : 'Save topic'}
            </Button>
          )}

          {topic.can_subscribe && (
            <Button
              variant="secondary"
              size="sm"
              onClick={toggleTopicSubscription}
              disabled={
                createSubscription.isPending || deleteSubscription.isPending
              }
            >
              {topic.subscribed ? 'Following' : 'Follow topic'}
            </Button>
          )}
        </div>
      )}

      {actionError && <ErrorState error={actionError} />}
    </>
  );
}
