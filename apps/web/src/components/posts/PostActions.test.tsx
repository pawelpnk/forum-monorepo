import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Post } from '@forum/shared';
import { PostActions } from './PostActions';

function createPost(overrides: Partial<Post> = {}): Post {
  return {
    id: 1,
    topic_id: 7,
    user_id: 1,
    created_at: '2026-06-08T12:00:00.000Z',
    author: {
      id: 1,
      username: 'alice',
      role: 'member',
    },
    body: 'First post',
    can_edit: false,
    can_delete: false,
    reaction_score: 0,
    my_reaction: null,
    can_react: false,
    bookmarked: false,
    can_bookmark: false,
    can_report: false,
    mentioned_users: [],
    ...overrides,
  };
}

function renderPostActions({
  bookmarkDisabled = false,
  deleteDisabled = false,
  post = createPost(),
  onDelete = vi.fn(),
  onReport = vi.fn(),
  onStartEditing = vi.fn(),
  onToggleBookmark = vi.fn(),
}: {
  bookmarkDisabled?: boolean;
  deleteDisabled?: boolean;
  post?: Post;
  onDelete?: () => void;
  onReport?: () => void;
  onStartEditing?: () => void;
  onToggleBookmark?: () => void;
} = {}) {
  const view = render(
    <PostActions
      bookmarkDisabled={bookmarkDisabled}
      deleteDisabled={deleteDisabled}
      post={post}
      onDelete={onDelete}
      onReport={onReport}
      onStartEditing={onStartEditing}
      onToggleBookmark={onToggleBookmark}
    />,
  );

  return {
    ...view,
    onDelete,
    onReport,
    onStartEditing,
    onToggleBookmark,
  };
}

describe('PostActions', () => {
  it('renders available actions and calls callbacks', async () => {
    const user = userEvent.setup();
    const post = createPost({
      can_bookmark: true,
      can_edit: true,
      can_report: true,
      can_delete: true,
    });
    const actions = renderPostActions({ post });

    await user.click(screen.getByRole('button', { name: 'Save post' }));
    await user.click(screen.getByRole('button', { name: 'Edit post' }));
    await user.click(screen.getByRole('button', { name: 'Report post' }));
    await user.click(screen.getByRole('button', { name: 'Delete post' }));

    expect(actions.onToggleBookmark).toHaveBeenCalledOnce();
    expect(actions.onStartEditing).toHaveBeenCalledOnce();
    expect(actions.onReport).toHaveBeenCalledOnce();
    expect(actions.onDelete).toHaveBeenCalledOnce();
  });

  it('renders active bookmark label and disabled pending actions', () => {
    renderPostActions({
      bookmarkDisabled: true,
      deleteDisabled: true,
      post: createPost({
        bookmarked: true,
        can_bookmark: true,
        can_delete: true,
      }),
    });

    const bookmarkButton = screen.getByRole('button', {
      name: 'Remove bookmark',
    });
    const deleteButton = screen.getByRole('button', { name: 'Delete post' });

    expect(bookmarkButton).toHaveAttribute('title', 'Saved');
    expect(bookmarkButton).toBeDisabled();
    expect(deleteButton).toBeDisabled();
  });

  it('renders an empty hidden actions container when no actions are available', () => {
    const { container } = renderPostActions();

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
});
