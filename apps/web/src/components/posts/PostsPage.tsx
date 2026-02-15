import { useParams } from '@tanstack/react-router';
import { usePosts } from '../../hooks/queries/posts/usePosts';
import { ErrorState } from '../../ui/ErrorState';
import { EmptyState } from '../../ui/EmptyState';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { Breadcrumbs } from '../../ui/Breadcrumbs';
import { NewPostForm } from './NewPostForm';

export function PostsPage() {
  const { topicId } = useParams({ from: '/topics/$topicId/posts' });
  const topicIdNum = Number(topicId);
  const topicIdOrNull = Number.isFinite(topicIdNum) ? topicIdNum : null;

  const { data: topicAndPosts, isLoading, error } = usePosts(topicIdOrNull);

  const categoryId = topicAndPosts?.topic.category_id;
  const { data: categories } = useCategories();

  const categoryName =
    categories?.find((category) => category.id === categoryId)?.name ??
    `Category #${categoryId}`;

  if (!topicIdOrNull) return <div>Invalid topic id</div>;

  if (isLoading) return <div>Loading posts...</div>;

  if (error) return <ErrorState error={error} />;

  if (!topicAndPosts?.posts?.length)
    return <EmptyState title="No posts yet." />;

  return (
    <div style={{ padding: 16 }}>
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
      <h1>Posts</h1>
      <ul>
        {topicAndPosts.posts.map((page) => (
          <li key={page.id}>
            <div>{page.body}</div>
            <small>id: {page.id}</small>
          </li>
        ))}
      </ul>
      {topicIdNum !== null && <NewPostForm topicId={topicIdNum} />}
    </div>
  );
}
