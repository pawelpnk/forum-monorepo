import { useParams } from '@tanstack/react-router';
import { usePosts } from '../../hooks/queries/posts/usePosts';
import { ErrorState } from '../errors/ErrorState';
import { EmptyState } from '../empties/EmptyState';

export function PostsPage() {
  const { topicId } = useParams({ from: '/topics/$topicId/posts' });
  const topicIdNum = Number(topicId);
  const topicIdOrNull = Number.isFinite(topicIdNum) ? topicIdNum : null;

  const { data, isLoading, error } = usePosts(topicIdOrNull);

  if (!topicIdOrNull) {
    return <div>Invalid topic id</div>;
  }

  if (isLoading) return <div>Loading posts...</div>;

  if (error) return <ErrorState error={error} />;

  if (!data?.length) return <EmptyState title="No posts yet." />;

  return (
    <div style={{ padding: 16 }}>
      <h1>Posts</h1>
      <ul>
        {data.map((page) => (
          <li key={page.id}>
            <div>{page.body}</div>
            <small>id: {page.id}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
