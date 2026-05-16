import { useLocation, useParams } from '@tanstack/react-router';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { usePosts } from '../../hooks/queries/posts/usePosts';
import { usePostTargetHighlight } from '../../hooks/ui/posts/usePostTargetHighlight';
import { useTopicSubscriptionSeen } from '../../hooks/ui/posts/useTopicSubscriptionSeen';
import { useAuth } from '../../ui/auth/useAuth';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { NewPostSection } from './NewPostSection';
import { PostCard } from './PostCard';
import { TopicHeader } from './TopicHeader';

const pageClass = 'mx-auto w-full max-w-4xl';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const listClass = 'mt-8 space-y-4';

export function PostsPage() {
  const location = useLocation();
  const { topicId } = useParams({ from: '/topics/$topicId/posts' });
  const topicIdNum = Number(topicId);
  const topicIdOrNull = Number.isFinite(topicIdNum) ? topicIdNum : null;
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';

  const { data: topicAndPosts, isLoading, error } = usePosts(topicIdOrNull);
  const { data: categories } = useCategories();
  const { targetPostId } = usePostTargetHighlight({
    locationHash: location.hash,
    posts: topicAndPosts?.posts ?? [],
  });

  const latestPost = topicAndPosts?.posts.at(-1);

  useTopicSubscriptionSeen({
    isAuthenticated,
    latestPostId: latestPost?.id,
    subscribed: topicAndPosts?.topic.subscribed ?? false,
    topicId: topicIdOrNull,
  });

  const categoryId = topicAndPosts?.topic.category_id;
  const categoryName =
    categories?.find((category) => category.id === categoryId)?.name ??
    `Category #${categoryId}`;

  if (!topicIdOrNull) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>Posts</h1>
        <p className={subtitleClass}>Invalid topic id.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>Posts</h1>
        <p className={subtitleClass}>Loading posts...</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  if (!topicAndPosts) {
    return <EmptyState title="Topic not found." />;
  }

  return (
    <div className={pageClass}>
      <TopicHeader
        categoryName={categoryName}
        isAuthenticated={isAuthenticated}
        topic={topicAndPosts.topic}
      />

      {topicAndPosts.posts.length ? (
        <ul className={listClass}>
          {topicAndPosts.posts.map((post) => (
            <PostCard
              key={post.id}
              isHighlighted={post.id === targetPostId}
              post={post}
              topicId={topicIdNum}
            />
          ))}
        </ul>
      ) : (
        <div className={listClass}>
          <EmptyState title="No posts yet." />
        </div>
      )}

      <NewPostSection
        isAuthenticated={status === 'authenticated'}
        topicId={topicIdNum}
      />
    </div>
  );
}
