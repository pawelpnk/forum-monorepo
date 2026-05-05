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
import { PostReactionControls } from './PostReactionControls';
import { PostBodyWithMentions } from './PostBodyWithMentions';

const pageClass = 'mx-auto w-full max-w-4xl';

const breadcrumbsWrapperClass = 'mb-6';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const topicNameClass = 'font-medium';

const listClass = 'mt-8 space-y-4';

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
  const hashedPostId = postIdFromHash(location.hash);
  const { topicId } = useParams({ from: '/topics/$topicId/posts' });
  const topicIdNum = Number(topicId);
  const topicIdOrNull = Number.isFinite(topicIdNum) ? topicIdNum : null;
  const { status } = useAuth();
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [draftBody, setDraftBody] = useState('');
  const [dismissedHighlightHash, setDismissedHighlightHash] = useState<
    string | null
  >(null);
  const lastHandledHashRef = useRef<string | null>(null);
  const highlightTimeoutRef = useRef<number | null>(null);

  const { data: topicAndPosts, isLoading, error } = usePosts(topicIdOrNull);
  const updatePost = useUpdatePost(topicIdNum);
  const deletePost = useDeletePost(topicIdNum);

  const categoryId = topicAndPosts?.topic.category_id;
  const { data: categories } = useCategories();
  const postActionError = updatePost.error ?? deletePost.error;
  const targetPostId =
    location.hash !== dismissedHighlightHash ? hashedPostId : null;

  const categoryName =
    categories?.find((category) => category.id === categoryId)?.name ??
    `Category #${categoryId}`;

  useEffect(() => {
    if (!topicAndPosts || lastHandledHashRef.current === location.hash) {
      return;
    }

    if (!hashedPostId) {
      lastHandledHashRef.current = location.hash;
      return;
    }

    const hasTargetPost = topicAndPosts.posts.some(
      (post) => post.id === hashedPostId,
    );

    lastHandledHashRef.current = location.hash;

    if (!hasTargetPost) return;

    const element = document.getElementById(`post-${hashedPostId}`);

    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });

    if (highlightTimeoutRef.current !== null) {
      window.clearTimeout(highlightTimeoutRef.current);
    }

    highlightTimeoutRef.current = window.setTimeout(() => {
      setDismissedHighlightHash(location.hash);
    }, 2500);
  }, [hashedPostId, location.hash, topicAndPosts]);

  useEffect(
    () => () => {
      if (highlightTimeoutRef.current !== null) {
        window.clearTimeout(highlightTimeoutRef.current);
      }
    },
    [],
  );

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

      {postActionError && <ErrorState error={postActionError} />}

      {topicAndPosts.posts.length ? (
        <ul className={listClass}>
          {topicAndPosts.posts.map((post) => (
            <li key={post.id}>
              <Card
                id={`post-${post.id}`}
                className={`p-5 ${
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

                {(post.can_edit || post.can_delete) &&
                  editingPostId !== post.id && (
                    <div className={actionsClass}>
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
