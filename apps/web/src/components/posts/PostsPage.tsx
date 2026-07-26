import { useLocation, useNavigate, useParams } from '@tanstack/react-router';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { usePosts } from '../../hooks/queries/posts/usePosts';
import { usePostTargetHighlight } from '../../hooks/ui/posts/usePostTargetHighlight';
import { useTopicSubscriptionSeen } from '../../hooks/ui/posts/useTopicSubscriptionSeen';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { NewPostSection } from './NewPostSection';
import { PostCard } from './PostCard';
import { TopicHeader } from './TopicHeader';
import { PaginationControls } from '../../ui/navigation/PaginationControls';
import { pageFromSearch } from '../../utils/navigation/pageFromSearch';
import {
  pageClass,
  titleClass,
  subtitleClass,
  listClass,
} from '../../styles/posts/PostsPage';

const POSTS_TITLE = 'Posts';
const INVALID_TOPIC_MESSAGE = 'Invalid topic id.';
const LOADING_POSTS_MESSAGE = 'Loading posts...';
const TOPIC_NOT_FOUND_TITLE = 'Topic not found.';
const EMPTY_POSTS_TITLE = 'No posts yet.';

export function PostsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { topicId } = useParams({ from: '/topics/$topicId/posts' });
  const topicIdNum = Number(topicId);
  const topicIdOrNull = Number.isFinite(topicIdNum) ? topicIdNum : null;
  const page = pageFromSearch(location.search);
  const { isAuthenticated } = useAuthAccess();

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
        <h1 className={titleClass}>{POSTS_TITLE}</h1>
        <p className={subtitleClass}>{INVALID_TOPIC_MESSAGE}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>{POSTS_TITLE}</h1>
        <p className={subtitleClass}>{LOADING_POSTS_MESSAGE}</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  if (!topicAndPosts) {
    return <EmptyState title={TOPIC_NOT_FOUND_TITLE} />;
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
          <EmptyState title={EMPTY_POSTS_TITLE} />
        </div>
      )}

      {topicAndPosts.pagination.total_pages > 1 && (
        <PaginationControls
          pagination={topicAndPosts.pagination}
          onPageChange={changePage}
        />
      )}

      <NewPostSection isAuthenticated={isAuthenticated} topicId={topicIdNum} />
    </div>
  );
}
