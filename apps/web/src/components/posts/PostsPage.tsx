import { usePosts } from '../../hooks/queries/posts/usePosts';

type Props = {
  topicId: number;
  onBack: () => void;
};

export function PostsPage({ topicId, onBack }: Props) {
  const { data, isLoading, error } = usePosts(topicId);

  if (isLoading) return <div>Loading posts...</div>;

  if (error) {
    return (
      <div style={{ padding: 16 }}>
        <button onClick={onBack}>← Back</button>
        <h2>Failed to load posts</h2>
        <pre>{JSON.stringify(error, null, 2)}</pre>
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      <button onClick={onBack}>← Back</button>
      <h1>Posts</h1>

      {data?.length ? (
        <ul>
          {data.map((page) => (
            <li key={page.id}>
              <div>{page.body}</div>
              <small>id: {page.id}</small>
            </li>
          ))}
        </ul>
      ) : (
        <div>No posts yet.</div>
      )}
    </div>
  );
}
