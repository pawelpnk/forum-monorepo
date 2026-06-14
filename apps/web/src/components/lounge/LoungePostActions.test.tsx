import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { LoungePost } from '@forum/shared';
import { LoungePostActions } from './LoungePostActions';

function createLoungePost(overrides: Partial<LoungePost> = {}): LoungePost {
  return {
    id: 1,
    body: 'First lounge post',
    created_at: '2026-05-09T10:00:00.000Z',
    author: {
      id: 1,
      username: 'alice',
      role: 'member',
    },
    mentioned_users: [],
    reaction_score: 0,
    my_reaction: null,
    can_react: true,
    can_edit: true,
    can_delete: true,
    bookmarked: false,
    can_bookmark: true,
    subscribed: false,
    can_subscribe: true,
    replies_count: 0,
    ...overrides,
  };
}

describe('LoungePostActions', () => {
  it('renders Save and Follow for inactive actions', () => {
    render(
      <LoungePostActions
        bookmarkPending={false}
        deletePending={false}
        post={createLoungePost()}
        subscriptionPending={false}
        onDelete={vi.fn()}
        onReport={vi.fn()}
        onStartEditing={vi.fn()}
        onToggleBookmark={vi.fn()}
        onToggleSubscription={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Save lounge post' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Follow post' }),
    ).toBeInTheDocument();
  });

  it('renders Saved and Following for active actions', () => {
    render(
      <LoungePostActions
        bookmarkPending={false}
        deletePending={false}
        post={createLoungePost({ bookmarked: true, subscribed: true })}
        subscriptionPending={false}
        onDelete={vi.fn()}
        onReport={vi.fn()}
        onStartEditing={vi.fn()}
        onToggleBookmark={vi.fn()}
        onToggleSubscription={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Remove bookmark' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Unfollow post' }),
    ).toBeInTheDocument();
  });

  it('calls edit and delete callbacks', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const onStartEditing = vi.fn();
    const post = createLoungePost();

    render(
      <LoungePostActions
        bookmarkPending={false}
        deletePending={false}
        post={post}
        subscriptionPending={false}
        onDelete={onDelete}
        onReport={vi.fn()}
        onStartEditing={onStartEditing}
        onToggleBookmark={vi.fn()}
        onToggleSubscription={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Edit lounge post' }));
    await user.click(
      screen.getByRole('button', { name: 'Delete lounge post' }),
    );

    expect(onStartEditing).toHaveBeenCalledWith(post);
    expect(onDelete).toHaveBeenCalledWith(1);
  });

  it('calls report callback when reporting is allowed', async () => {
    const user = userEvent.setup();
    const onReport = vi.fn();
    const post = createLoungePost({ can_report: true });

    render(
      <LoungePostActions
        bookmarkPending={false}
        deletePending={false}
        post={post}
        subscriptionPending={false}
        onDelete={vi.fn()}
        onReport={onReport}
        onStartEditing={vi.fn()}
        onToggleBookmark={vi.fn()}
        onToggleSubscription={vi.fn()}
      />,
    );

    await user.click(
      screen.getByRole('button', { name: 'Report lounge post' }),
    );

    expect(onReport).toHaveBeenCalledWith(post);
  });
});
