import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from '@tanstack/react-router';
import { usePosts } from '../../hooks/queries/posts/usePosts';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { Breadcrumbs } from '../../ui/navigation/Breadcrumbs';
import { NewPostForm } from './NewPostForm';
import { Card } from '../../ui/primitives/card/Card';
import { useAuth } from '../../ui/auth/useAuth';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import { useUpdatePost } from '../../hooks/queries/posts/useUpdatePost';
import { useDeletePost } from '../../hooks/queries/posts/useDeletePost';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useCreateSubscription } from '../../hooks/queries/subscriptions/useCreateSubscription';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';
import { useMarkSubscriptionSeen } from '../../hooks/queries/subscriptions/useMarkSubscriptionSeen';
import { PostReactionControls } from './PostReactionControls';
import { PostBodyWithMentions } from './PostBodyWithMentions';

const pageClass = 'mx-auto w-full max-w-4xl';

const breadcrumbsWrapperClass = 'mb-6';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const topicNameClass = 'font-medium';

const listClass = 'mt-8 space-y-4';

const postCardClass = 'scroll-mt-40 p-5';

const metaClass = 'mt-3 text-xs text-zinc-500 dark:text-zinc-500';

const postHeaderClass = 'mb-3 flex items-center justify-between gap-3';

const authorMetaClass =
  'flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400';

const authorLinkClass =
  'font-medium text-zinc-900 transition hover:text-black dark:text-zinc-100 dark:hover:text-white';

const adminBadgeClass =
  'rounded-full border border-sky-300 bg-sky-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200';

const highlightedPostClass =
  'ring-2 ring-amber-400 bg-amber-50 shadow-lg shadow-amber-500/20 transition-colors duration-1000 dark:ring-amber-300 dark:bg-amber-950/40 dark:shadow-amber-300/10';

const replyHeaderClass = 'mb-4';

const replyTitleClass = 'text-lg font-semibold text-zinc-950 dark:text-zinc-50';

const replySubtitleClass = 'mt-1 text-sm text-zinc-600 dark:text-zinc-400';

const actionsClass = 'mt-4 flex items-center gap-2';

const topicActionsClass = 'mt-4 flex flex-wrap items-center gap-2';

const editFormClass = 'mt-4 space-y-3';

const editFooterClass = 'flex items-center justify-end gap-2';

function postIdFromHash(hash: string) {
  const match = hash.match(/^#?post-(\d+)$/);

  if (!match) return null;

  const postId = Number(match[1]);

  return Number.isFinite(postId) ? postId : null;
}

export function PostsPage() {
  const location = useLocation();
  const { topicId } = useParams({ from: '/topics/$topicId/posts' });
  const topicIdNum = Number(topicId);
  const topicIdOrNull = Number.isFinite(topicIdNum) ? topicIdNum : null;
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [draftBody, setDraftBody] = useState('');
  const [targetPostId, setTargetPostId] = useState<number | null>(null);
  const hasScheduledHighlightRef = useRef(false);
  const seenTopicIdRef = useRef<number | null>(null);

  const { data: topicAndPosts, isLoading, error } = usePosts(topicIdOrNull);
  const updatePost = useUpdatePost(topicIdNum);
  const deletePost = useDeletePost(topicIdNum);
  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();
  const createSubscription = useCreateSubscription();
  const deleteSubscription = useDeleteSubscription();
  const markSubscriptionSeen = useMarkSubscriptionSeen();

  const categoryId = topicAndPosts?.topic.category_id;
  const { data: categories } = useCategories();
  const postActionError =
    updatePost.error ??
    deletePost.error ??
    createBookmark.error ??
    deleteBookmark.error ??
    createSubscription.error ??
    deleteSubscription.error;

  const categoryName =
    categories?.find((category) => category.id === categoryId)?.name ??
    `Category #${categoryId}`;

  useEffect(() => {
    const postId = postIdFromHash(location.hash);

    const frameId = window.requestAnimationFrame(() => {
      setTargetPostId(postId);
      hasScheduledHighlightRef.current = false;
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [location.hash]);

  useEffect(() => {
    if (!targetPostId || hasScheduledHighlightRef.current || !topicAndPosts) {
      return;
    }

    const hasTargetPost = topicAndPosts.posts.some(
      (post) => post.id === targetPostId,
    );

    if (!hasTargetPost) return;

    const element = document.getElementById(`post-${targetPostId}`);

    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    hasScheduledHighlightRef.current = true;

    const timeoutId = window.setTimeout(() => {
      setTargetPostId(null);
    }, 2500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [targetPostId, topicAndPosts]);

  useEffect(() => {
    if (
      !isAuthenticated ||
      !topicAndPosts?.topic.subscribed ||
      !topicIdOrNull ||
      seenTopicIdRef.current === topicIdOrNull
    ) {
      return;
    }

    const latestPost = topicAndPosts.posts.at(-1);
    seenTopicIdRef.current = topicIdOrNull;

    markSubscriptionSeen.mutate({
      subscribableType: 'Topic',
      subscribableId: topicIdOrNull,
      lastSeenRecordId: latestPost?.id,
    });
  }, [isAuthenticated, markSubscriptionSeen, topicAndPosts, topicIdOrNull]);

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

  function startEditing(postId: number, body: string) {
    setEditingPostId(postId);
    setDraftBody(body);
  }

  function cancelEditing() {
    setEditingPostId(null);
    setDraftBody('');
    updatePost.reset();
  }

  function savePost(postId: number) {
    updatePost.mutate(
      { postId, body: draftBody },
      {
        onSuccess: () => {
          setEditingPostId(null);
          setDraftBody('');
        },
      },
    );
  }

  function confirmDelete(postId: number) {
    if (!window.confirm('Delete this post?')) return;

    deletePost.mutate(postId);
  }

  function toggleTopicBookmark() {
    const variables = {
      bookmarkableType: 'Topic' as const,
      bookmarkableId: topicAndPosts.topic.id,
    };

    if (topicAndPosts.topic.bookmarked) {
      deleteBookmark.mutate(variables);
    } else {
      createBookmark.mutate(variables);
    }
  }

  function togglePostBookmark(postId: number, bookmarked: boolean) {
    const variables = {
      bookmarkableType: 'Post' as const,
      bookmarkableId: postId,
    };

    if (bookmarked) {
      deleteBookmark.mutate(variables);
    } else {
      createBookmark.mutate(variables);
    }
  }

  function toggleTopicSubscription() {
    const variables = {
      subscribableType: 'Topic' as const,
      subscribableId: topicAndPosts.topic.id,
    };

    if (topicAndPosts.topic.subscribed) {
      deleteSubscription.mutate(variables);
    } else {
      createSubscription.mutate(variables);
    }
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

      {isAuthenticated && (
        <div className={topicActionsClass}>
          {topicAndPosts.topic.can_bookmark && (
            <Button
              variant="secondary"
              size="sm"
              onClick={toggleTopicBookmark}
              disabled={createBookmark.isPending || deleteBookmark.isPending}
            >
              {topicAndPosts.topic.bookmarked ? 'Saved' : 'Save topic'}
            </Button>
          )}

          {topicAndPosts.topic.can_subscribe && (
            <Button
              variant="secondary"
              size="sm"
              onClick={toggleTopicSubscription}
              disabled={
                createSubscription.isPending || deleteSubscription.isPending
              }
            >
              {topicAndPosts.topic.subscribed ? 'Following' : 'Follow topic'}
            </Button>
          )}
        </div>
      )}

      {postActionError && <ErrorState error={postActionError} />}

      {topicAndPosts.posts.length ? (
        <ul className={listClass}>
          {topicAndPosts.posts.map((post) => (
            <li key={post.id}>
              <Card
                id={`post-${post.id}`}
                className={`${postCardClass} ${
                  post.id === targetPostId ? highlightedPostClass : ''
                }`}
              >
                {editingPostId === post.id ? (
                  <div className={editFormClass}>
                    <Textarea
                      aria-label={`Edit post ${post.id}`}
                      value={draftBody}
                      onChange={(event) => setDraftBody(event.target.value)}
                      disabled={updatePost.isPending}
                    />

                    <div className={editFooterClass}>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={cancelEditing}
                        disabled={updatePost.isPending}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => savePost(post.id)}
                        disabled={
                          updatePost.isPending || draftBody.trim().length === 0
                        }
                      >
                        {updatePost.isPending ? 'Saving...' : 'Save'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={postHeaderClass}>
                      <div className={authorMetaClass}>
                        <Link
                          to="/users/$username"
                          params={{ username: post.author.username }}
                          className={authorLinkClass}
                        >
                          {post.author.username}
                        </Link>
                        {post.author.role === 'admin' && (
                          <span className={adminBadgeClass}>Admin</span>
                        )}
                      </div>
                    </div>

                    <PostBodyWithMentions
                      body={post.body}
                      mentionedUsers={post.mentioned_users}
                    />

                    <div className={metaClass}>Post #{post.id}</div>

                    <PostReactionControls topicId={topicIdNum} post={post} />
                  </>
                )}

                {(post.can_bookmark || post.can_edit || post.can_delete) &&
                  editingPostId !== post.id && (
                    <div className={actionsClass}>
                      {post.can_bookmark && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            togglePostBookmark(post.id, post.bookmarked)
                          }
                          disabled={
                            createBookmark.isPending || deleteBookmark.isPending
                          }
                        >
                          {post.bookmarked ? 'Saved' : 'Save'}
                        </Button>
                      )}

                      {post.can_edit && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => startEditing(post.id, post.body)}
                        >
                          Edit
                        </Button>
                      )}

                      {post.can_delete && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => confirmDelete(post.id)}
                          disabled={deletePost.isPending}
                        >
                          {deletePost.isPending ? 'Deleting...' : 'Delete'}
                        </Button>
                      )}
                    </div>
                  )}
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
