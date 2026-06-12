import { useLocation, useNavigate, useParams } from '@tanstack/react-router';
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
import { PaginationControls } from '../../ui/navigation/PaginationControls';
import { pageFromSearch } from '../../utils/navigation/pageFromSearch';

const pageClass = 'mx-auto w-full max-w-4xl';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const listClass = 'mt-8 space-y-4';

export function PostsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { topicId } = useParams({ from: '/topics/$topicId/posts' });
  const topicIdNum = Number(topicId);
  const topicIdOrNull = Number.isFinite(topicIdNum) ? topicIdNum : null;
  const page = pageFromSearch(location.search);
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';

  const {
    data: topicAndPosts,
    isLoading,
    error,
  } = usePosts(topicIdOrNull, page);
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
  const pagination = topicAndPosts?.pagination;
  const firstPostDisplayNumber = pagination
    ? (pagination.page - 1) * pagination.per_page + 1
    : 1;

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

  function changePage(nextPage: number) {
    void navigate({
      to: '/topics/$topicId/posts',
      params: { topicId },
      search: nextPage === 1 ? {} : { page: nextPage },
    });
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
          {topicAndPosts.posts.map((post, index) => (
            <PostCard
              key={post.id}
              displayNumber={firstPostDisplayNumber + index}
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

      {topicAndPosts.pagination.total_pages > 1 && (
        <PaginationControls
          pagination={topicAndPosts.pagination}
          onPageChange={changePage}
        />
      )}

      <NewPostSection
        isAuthenticated={status === 'authenticated'}
        topicId={topicIdNum}
      />
    </div>
  );
}
