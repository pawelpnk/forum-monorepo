import { useEffect, useRef, useState } from 'react';
import type { LoungePost, LoungeReply } from '@forum/shared';
import { Link, useLocation } from '@tanstack/react-router';
import { useAuth } from '../../ui/auth/useAuth';
import { useLoungePosts } from '../../hooks/queries/lounge/useLoungePosts';
import { useCreateLoungePost } from '../../hooks/queries/lounge/useCreateLoungePost';
import { useUpdateLoungePost } from '../../hooks/queries/lounge/useUpdateLoungePost';
import { useDeleteLoungePost } from '../../hooks/queries/lounge/useDeleteLoungePost';
import { useToggleLoungePostReaction } from '../../hooks/queries/lounge/useToggleLoungePostReaction';
import { useCreateLoungeReply } from '../../hooks/queries/lounge/useCreateLoungeReply';
import { useUpdateLoungeReply } from '../../hooks/queries/lounge/useUpdateLoungeReply';
import { useDeleteLoungeReply } from '../../hooks/queries/lounge/useDeleteLoungeReply';
import { useToggleLoungeReplyReaction } from '../../hooks/queries/lounge/useToggleLoungeReplyReaction';
import { Card } from '../../ui/primitives/card/Card';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { BodyWithMentions } from '../posts/BodyWithMentions';
import { LoungeReactionControls } from './LoungeReactionControls';
import { LoungePostReactionDetailsModal } from './LoungePostReactionDetailsModal';
import { LoungeReplyReactionDetailsModal } from './LoungeReplyReactionDetailsModal';
import { joinClasses } from '../../helpers/joinClasses';

const pageClass = 'mx-auto w-full max-w-4xl';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const formCardClass = 'mt-6 p-5';

const listClass = 'mt-8 space-y-4';

const postCardClass = 'scroll-mt-40 p-5';

const postHeaderClass = 'mb-3 flex items-center justify-between gap-3';

const authorMetaClass =
  'flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400';

const authorLinkClass =
  'font-medium text-zinc-900 transition hover:text-black dark:text-zinc-100 dark:hover:text-white';

const adminBadgeClass =
  'rounded-full border border-sky-300 bg-sky-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200';

const metaClass = 'mt-3 text-xs text-zinc-500 dark:text-zinc-500';

const actionsClass = 'mt-4 flex items-center gap-2';

const formClass = 'space-y-4';

const footerClass = 'flex items-center justify-between gap-3';

const counterClass = 'text-xs text-zinc-500 dark:text-zinc-500';

const editFormClass = 'mt-4 space-y-3';

const editFooterClass = 'flex items-center justify-end gap-2';

const repliesClass =
  'mt-6 space-y-4 border-t border-zinc-200 pt-5 dark:border-zinc-800';

const repliesTitleClass =
  'text-sm font-semibold text-zinc-950 dark:text-zinc-50';

const replyItemClass =
  'scroll-mt-40 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50';

const replyFormClass = 'mt-4 space-y-3';

const noticeClass =
  'mt-4 rounded-xl border border-dashed border-zinc-200 p-4 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400';

const highlightedClass =
  'ring-2 ring-amber-400 bg-amber-50 shadow-lg shadow-amber-500/20 transition-colors duration-1000 dark:ring-amber-300 dark:bg-amber-950/40 dark:shadow-amber-300/10';

const emptyLoungePosts: LoungePost[] = [];

function targetIdFromHash(hash: string) {
  const normalizedHash = hash.startsWith('#') ? hash.slice(1) : hash;
  const match = normalizedHash.match(/^lounge-(post|reply)-(\d+)$/);

  return match ? normalizedHash : null;
}

function hasTarget(posts: LoungePost[], targetId: string) {
  return posts.some((post) => {
    if (`lounge-post-${post.id}` === targetId) return true;

    return post.replies.some(
      (reply) => `lounge-reply-${reply.id}` === targetId,
    );
  });
}

export function LoungePage() {
  const location = useLocation();
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const [newPostBody, setNewPostBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [replyingToPostId, setReplyingToPostId] = useState<number | null>(null);
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [draftBody, setDraftBody] = useState('');
  const [targetElementId, setTargetElementId] = useState<string | null>(null);
  const hasScheduledHighlightRef = useRef(false);

  const { data, isLoading, error } = useLoungePosts();
  const createPost = useCreateLoungePost();
  const updatePost = useUpdateLoungePost();
  const deletePost = useDeleteLoungePost();
  const togglePostReaction = useToggleLoungePostReaction();
  const createReply = useCreateLoungeReply();
  const updateReply = useUpdateLoungeReply();
  const deleteReply = useDeleteLoungeReply();
  const toggleReplyReaction = useToggleLoungeReplyReaction();

  const loungePosts = data?.lounge_posts ?? emptyLoungePosts;
  const actionError =
    updatePost.error ??
    deletePost.error ??
    updateReply.error ??
    deleteReply.error;

  useEffect(() => {
    const targetId = targetIdFromHash(location.hash);

    const frameId = window.requestAnimationFrame(() => {
      setTargetElementId(targetId);
      hasScheduledHighlightRef.current = false;
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [location.hash]);

  useEffect(() => {
    if (
      !targetElementId ||
      hasScheduledHighlightRef.current ||
      !hasTarget(loungePosts, targetElementId)
    ) {
      return;
    }

    const element = document.getElementById(targetElementId);

    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    hasScheduledHighlightRef.current = true;

    const timeoutId = window.setTimeout(() => {
      setTargetElementId(null);
    }, 2500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [targetElementId, loungePosts]);

  function submitPost() {
    createPost.mutate(newPostBody, {
      onSuccess: () => setNewPostBody(''),
    });
  }

  function submitReply(loungePostId: number) {
    const body = replyDrafts[loungePostId] ?? '';

    createReply.mutate(
      { loungePostId, body },
      {
        onSuccess: () => {
          setReplyDrafts((current) => ({
            ...current,
            [loungePostId]: '',
          }));
          setReplyingToPostId(null);
        },
      },
    );
  }

  function startReplying(loungePostId: number) {
    setReplyingToPostId(loungePostId);
    createReply.reset();
  }

  function cancelReply(loungePostId: number) {
    setReplyingToPostId(null);
    setReplyDrafts((current) => ({
      ...current,
      [loungePostId]: '',
    }));
    createReply.reset();
  }

  function startEditingPost(post: LoungePost) {
    setEditingPostId(post.id);
    setEditingReplyId(null);
    setDraftBody(post.body);
  }

  function startEditingReply(reply: LoungeReply) {
    setEditingReplyId(reply.id);
    setEditingPostId(null);
    setDraftBody(reply.body);
  }

  function cancelEditing() {
    setEditingPostId(null);
    setEditingReplyId(null);
    setDraftBody('');
    updatePost.reset();
    updateReply.reset();
  }

  function savePost(loungePostId: number) {
    updatePost.mutate(
      { loungePostId, body: draftBody },
      {
        onSuccess: () => {
          setEditingPostId(null);
          setDraftBody('');
        },
      },
    );
  }

  function saveReply(loungePostId: number, replyId: number) {
    updateReply.mutate(
      { loungePostId, replyId, body: draftBody },
      {
        onSuccess: () => {
          setEditingReplyId(null);
          setDraftBody('');
        },
      },
    );
  }

  function confirmDeletePost(loungePostId: number) {
    if (!window.confirm('Delete this lounge post?')) return;

    deletePost.mutate(loungePostId);
  }

  function confirmDeleteReply(loungePostId: number, replyId: number) {
    if (!window.confirm('Delete this lounge reply?')) return;

    deleteReply.mutate({ loungePostId, replyId });
  }

  function renderAuthor(author: LoungePost['author']) {
    return (
      <div className={authorMetaClass}>
        <Link
          to="/users/$username"
          params={{ username: author.username }}
          className={authorLinkClass}
        >
          {author.username}
        </Link>
        {author.role === 'admin' && (
          <span className={adminBadgeClass}>Admin</span>
        )}
      </div>
    );
  }

  function renderReply(loungePost: LoungePost, reply: LoungeReply) {
    const isHighlighted = targetElementId === `lounge-reply-${reply.id}`;

    return (
      <li key={reply.id}>
        <div
          id={`lounge-reply-${reply.id}`}
          className={joinClasses(
            replyItemClass,
            isHighlighted && highlightedClass,
          )}
        >
          {editingReplyId === reply.id ? (
            <div className={editFormClass}>
              <Textarea
                aria-label={`Edit lounge reply ${reply.id}`}
                value={draftBody}
                onChange={(event) => setDraftBody(event.target.value)}
                disabled={updateReply.isPending}
              />

              <div className={editFooterClass}>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={cancelEditing}
                  disabled={updateReply.isPending}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => saveReply(loungePost.id, reply.id)}
                  disabled={
                    updateReply.isPending || draftBody.trim().length === 0
                  }
                >
                  {updateReply.isPending ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className={postHeaderClass}>
                {renderAuthor(reply.author)}
              </div>

              <BodyWithMentions
                body={reply.body}
                mentionedUsers={reply.mentioned_users}
              />

              <div className={metaClass}>Reply #{reply.id}</div>

              <LoungeReactionControls
                label="lounge reply"
                reactionScore={reply.reaction_score}
                myReaction={reply.my_reaction}
                canReact={reply.can_react}
                isPending={toggleReplyReaction.isPending}
                error={toggleReplyReaction.error}
                onReact={(kind) =>
                  toggleReplyReaction.mutate({
                    loungePostId: loungePost.id,
                    replyId: reply.id,
                    kind,
                  })
                }
                renderDetailsModal={(modalProps) => (
                  <LoungeReplyReactionDetailsModal
                    loungePostId={loungePost.id}
                    replyId={reply.id}
                    {...modalProps}
                  />
                )}
              />
            </>
          )}

          {(reply.can_edit || reply.can_delete) &&
            editingReplyId !== reply.id && (
              <div className={actionsClass}>
                {reply.can_edit && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => startEditingReply(reply)}
                  >
                    Edit
                  </Button>
                )}

                {reply.can_delete && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => confirmDeleteReply(loungePost.id, reply.id)}
                    disabled={deleteReply.isPending}
                  >
                    {deleteReply.isPending ? 'Deleting...' : 'Delete'}
                  </Button>
                )}
              </div>
            )}
        </div>
      </li>
    );
  }

  return (
    <div className={pageClass}>
      <div>
        <h1 className={titleClass}>Lounge</h1>
        <p className={subtitleClass}>
          Free-form discussion for whatever does not need a category or topic.
        </p>
      </div>

      {isAuthenticated ? (
        <Card className={formCardClass}>
          <div className={formClass}>
            {createPost.error && <ErrorState error={createPost.error} />}

            <Textarea
              aria-label="Create lounge post"
              value={newPostBody}
              onChange={(event) => setNewPostBody(event.target.value)}
              disabled={createPost.isPending}
              placeholder="Start a lounge post..."
            />

            <div className={footerClass}>
              <span className={counterClass}>
                {newPostBody.length} characters
              </span>

              <Button
                onClick={submitPost}
                disabled={
                  createPost.isPending || newPostBody.trim().length === 0
                }
              >
                {createPost.isPending ? 'Posting...' : 'Post'}
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card className={formCardClass}>
          <p className={subtitleClass}>Sign in to create a lounge post.</p>
        </Card>
      )}

      {actionError && <ErrorState error={actionError} />}

      {isLoading && <p className={subtitleClass}>Loading lounge posts...</p>}

      {error && <ErrorState error={error} />}

      {!isLoading && !error && loungePosts.length === 0 && (
        <div className={listClass}>
          <EmptyState title="No lounge posts yet." />
        </div>
      )}

      {!isLoading && !error && loungePosts.length > 0 && (
        <ul className={listClass}>
          {loungePosts.map((post) => {
            const replyDraft = replyDrafts[post.id] ?? '';
            const isReplying = replyingToPostId === post.id;
            const isHighlighted = targetElementId === `lounge-post-${post.id}`;

            return (
              <li key={post.id}>
                <Card
                  id={`lounge-post-${post.id}`}
                  className={joinClasses(
                    postCardClass,
                    isHighlighted && highlightedClass,
                  )}
                >
                  {editingPostId === post.id ? (
                    <div className={editFormClass}>
                      <Textarea
                        aria-label={`Edit lounge post ${post.id}`}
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
                            updatePost.isPending ||
                            draftBody.trim().length === 0
                          }
                        >
                          {updatePost.isPending ? 'Saving...' : 'Save'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className={postHeaderClass}>
                        {renderAuthor(post.author)}
                      </div>

                      <BodyWithMentions
                        body={post.body}
                        mentionedUsers={post.mentioned_users}
                      />

                      <div className={metaClass}>Lounge post #{post.id}</div>

                      <LoungeReactionControls
                        label="lounge post"
                        reactionScore={post.reaction_score}
                        myReaction={post.my_reaction}
                        canReact={post.can_react}
                        isPending={togglePostReaction.isPending}
                        error={togglePostReaction.error}
                        onReact={(kind) =>
                          togglePostReaction.mutate({
                            loungePostId: post.id,
                            kind,
                          })
                        }
                        renderDetailsModal={(modalProps) => (
                          <LoungePostReactionDetailsModal
                            loungePostId={post.id}
                            {...modalProps}
                          />
                        )}
                      />
                    </>
                  )}

                  {(post.can_edit || post.can_delete) &&
                    editingPostId !== post.id && (
                      <div className={actionsClass}>
                        {post.can_edit && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => startEditingPost(post)}
                          >
                            Edit
                          </Button>
                        )}

                        {post.can_delete && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => confirmDeletePost(post.id)}
                            disabled={deletePost.isPending}
                          >
                            {deletePost.isPending ? 'Deleting...' : 'Delete'}
                          </Button>
                        )}
                      </div>
                    )}

                  <div className={repliesClass}>
                    <h2 className={repliesTitleClass}>Replies</h2>

                    {post.replies.length > 0 && (
                      <ul className="mt-3 space-y-3">
                        {post.replies.map((reply) => renderReply(post, reply))}
                      </ul>
                    )}

                    {isAuthenticated && !isReplying && (
                      <div className={replyFormClass}>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => startReplying(post.id)}
                        >
                          Reply
                        </Button>
                      </div>
                    )}

                    {isAuthenticated && isReplying && (
                      <div className={replyFormClass}>
                        {createReply.error && (
                          <ErrorState error={createReply.error} />
                        )}

                        <Textarea
                          aria-label={`Reply to lounge post ${post.id}`}
                          value={replyDraft}
                          onChange={(event) =>
                            setReplyDrafts((current) => ({
                              ...current,
                              [post.id]: event.target.value,
                            }))
                          }
                          disabled={createReply.isPending}
                          placeholder="Write a reply..."
                        />

                        <div className={footerClass}>
                          <span className={counterClass}>
                            {replyDraft.length} characters
                          </span>

                          <div className={editFooterClass}>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => cancelReply(post.id)}
                              disabled={createReply.isPending}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => submitReply(post.id)}
                              disabled={
                                createReply.isPending ||
                                replyDraft.trim().length === 0
                              }
                            >
                              {createReply.isPending
                                ? 'Replying...'
                                : 'Post reply'}
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {!isAuthenticated && (
                      <div className={noticeClass}>Sign in to reply.</div>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
