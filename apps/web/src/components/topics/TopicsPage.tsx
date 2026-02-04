import { useState } from 'react';
import { useTopics } from '../../hooks/queries/topics/useTopics';
import { PostsPage } from '../posts/PostsPage';

type Props = {
  categoryId: number;
  onBack: () => void;
};

export function TopicsPage({ categoryId, onBack }: Props) {
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const { data, isLoading, error } = useTopics(categoryId);

  if (selectedTopicId !== null) {
    return (
      <PostsPage
        topicId={selectedTopicId}
        onBack={() => setSelectedTopicId(null)}
      />
    );
  }

  if (isLoading) return <div>Loading topics...</div>;

  if (error) {
    return (
      <div>
        <button onClick={onBack}>← Back</button>
        <h2>Failed to load topics</h2>
        <pre>{JSON.stringify(error, null, 2)}</pre>
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      <button onClick={onBack}>← Back</button>
      <h1>Topics</h1>

      {data?.length ? (
        <ul>
          {data.map((topic) => (
            <li key={topic.id}>
              <button
                type="button"
                onClick={() => setSelectedTopicId(topic.id)}
              >
                {topic.title}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div>No topics yet.</div>
      )}
    </div>
  );
}
