import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NewPostSection } from './NewPostSection';

vi.mock('./NewPostForm', () => ({
  NewPostForm: ({ topicId }: { topicId: number }) => (
    <div>NewPostForm topicId={topicId}</div>
  ),
}));

describe('NewPostSection', () => {
  it('renders the reply form for authenticated users', () => {
    render(<NewPostSection isAuthenticated={true} topicId={7} />);

    expect(screen.getByText('Add a reply')).toBeInTheDocument();
    expect(screen.getByText('NewPostForm topicId=7')).toBeInTheDocument();
  });

  it('renders the sign-in message for guests', () => {
    render(<NewPostSection isAuthenticated={false} topicId={7} />);

    expect(screen.getByText('Sign in to add a reply.')).toBeInTheDocument();
    expect(screen.queryByText('NewPostForm topicId=7')).not.toBeInTheDocument();
  });
});
