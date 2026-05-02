import { useParams } from '@tanstack/react-router';
import { usePosts } from '../../hooks/queries/posts/usePosts';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { Breadcrumbs } from '../../ui/navigation/Breadcrumbs';
import { NewPostForm } from './NewPostForm';
import { Card } from '../../ui/primitives/card/Card';
import { useAuth } from '../../ui/auth/useAuth';

const pageClass = 'mx-auto w-full max-w-4xl';

const breadcrumbsWrapperClass = 'mb-6';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const topicNameClass = 'font-medium';

const listClass = 'mt-8 space-y-4';

const bodyClass =
  'whitespace-pre-wrap text-sm leading-7 text-zinc-800 dark:text-zinc-200';

const metaClass = 'mt-3 text-xs text-zinc-500 dark:text-zinc-500';

const replyHeaderClass = 'mb-4';

const replyTitleClass = 'text-lg font-semibold text-zinc-950 dark:text-zinc-50';

const replySubtitleClass = 'mt-1 text-sm text-zinc-600 dark:text-zinc-400';

export function PostsPage() {
  const { topicId } = useParams({ from: '/topics/$topicId/posts' });
  const topicIdNum = Number(topicId);
  const topicIdOrNull = Number.isFinite(topicIdNum) ? topicIdNum : null;
  const { status } = useAuth();

  const { data: topicAndPosts, isLoading, error } = usePosts(topicIdOrNull);

  const categoryId = topicAndPosts?.topic.category_id;
  const { data: categories } = useCategories();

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
      <div className={breadcrumbsWrapperClass}>
        <Breadcrumbs
          items={[
            { label: 'Categories', to: '/categories' },
            {
              label: categoryName,
              to: '/categories/$categoryId/topics',
              params: { categoryId: String(categoryId) },
            },
            { label: topicAndPosts.topic.title },
            { label: 'Posts' },
          ]}
        />
      </div>

      <div>
        <h1 className={titleClass}>Posts</h1>
        <p className={subtitleClass}>
          Reading discussion in{' '}
          <span className={topicNameClass}>{topicAndPosts.topic.title}</span>.
        </p>
      </div>

      {topicAndPosts.posts.length ? (
        <ul className={listClass}>
          {topicAndPosts.posts.map((post) => (
            <li key={post.id}>
              <Card className="p-5">
                <div className={bodyClass}>{post.body}</div>
                <div className={metaClass}>Post #{post.id}</div>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <div className={listClass}>
          <EmptyState title="No posts yet." />
        </div>
      )}

      {status === 'authenticated' ? (
        <Card className="mt-8 p-5">
          <div className={replyHeaderClass}>
            <h2 className={replyTitleClass}>Add a reply</h2>
            <p className={replySubtitleClass}>
              Join the conversation and post your response.
            </p>
          </div>

          <NewPostForm topicId={topicIdNum} />
        </Card>
      ) : (
        <Card className="mt-8 p-5">
          <p className={replySubtitleClass}>Sign in to add a reply.</p>
        </Card>
      )}
    </div>
  );
}
