import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { LoungePost, LoungeReply } from '@forum/shared';
import { Link, useLocation } from '@tanstack/react-router';
import { useAuth } from '../../ui/auth/useAuth';
import { useLoungePosts } from '../../hooks/queries/lounge/useLoungePosts';
import { useLoungeReplies } from '../../hooks/queries/lounge/useLoungeReplies';
import { useCreateLoungePost } from '../../hooks/queries/lounge/useCreateLoungePost';
import { useUpdateLoungePost } from '../../hooks/queries/lounge/useUpdateLoungePost';
import { useDeleteLoungePost } from '../../hooks/queries/lounge/useDeleteLoungePost';
import { useToggleLoungePostReaction } from '../../hooks/queries/lounge/useToggleLoungePostReaction';
import { useCreateLoungeReply } from '../../hooks/queries/lounge/useCreateLoungeReply';
import { useUpdateLoungeReply } from '../../hooks/queries/lounge/useUpdateLoungeReply';
import { useDeleteLoungeReply } from '../../hooks/queries/lounge/useDeleteLoungeReply';
import { useToggleLoungeReplyReaction } from '../../hooks/queries/lounge/useToggleLoungeReplyReaction';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useCreateSubscription } from '../../hooks/queries/subscriptions/useCreateSubscription';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';
import { useMarkSubscriptionSeen } from '../../hooks/queries/subscriptions/useMarkSubscriptionSeen';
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

const repliesHeaderClass = 'flex flex-wrap items-center justify-between gap-3';

const replyItemClass =
  'scroll-mt-40 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50';

const replyFormClass = 'mt-4 space-y-3';

const noticeClass =
  'mt-4 rounded-xl border border-dashed border-zinc-200 p-4 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400';

const highlightedClass =
  'ring-2 ring-amber-400 bg-amber-50 shadow-lg shadow-amber-500/20 transition-colors duration-1000 dark:ring-amber-300 dark:bg-amber-950/40 dark:shadow-amber-300/10';

const emptyLoungePosts: LoungePost[] = [];
const emptyReplies: LoungeReply[] = [];

function targetIdFromHash(hash: string) {
  const normalizedHash = hash.startsWith('#') ? hash.slice(1) : hash;
  const match = normalizedHash.match(/^lounge-(post|reply)-(\d+)$/);

  return match ? normalizedHash : null;
}

function loungePostIdFromLocationState(state: unknown) {
  if (!state || typeof state !== 'object' || !('loungePostId' in state)) {
    return null;
  }

  const loungePostId = state.loungePostId;

  return typeof loungePostId === 'number' ? loungePostId : null;
}

function repliesToggleLabel(repliesCount: number, expanded: boolean) {
  if (expanded) return 'Hide replies';

  return `Show ${repliesCount} ${repliesCount === 1 ? 'reply' : 'replies'}`;
}

type LoungeRepliesListProps = {
  loungePost: LoungePost;
  expanded: boolean;
  targetElementId: string | null;
  onTargetHandled: () => void;
  renderReply: (loungePost: LoungePost, reply: LoungeReply) => ReactNode;
};

function LoungeRepliesList({
  loungePost,
  expanded,
  targetElementId,
  onTargetHandled,
  renderReply,
}: LoungeRepliesListProps) {
  const { data, isLoading, error } = useLoungeReplies(loungePost.id, expanded);
  const replies = data?.replies ?? emptyReplies;

  useEffect(() => {
    if (
      !expanded ||
      !targetElementId ||
      !targetElementId.startsWith('lounge-reply-') ||
      !replies.some((reply) => `lounge-reply-${reply.id}` === targetElementId)
    ) {
      return;
    }

    const element = document.getElementById(targetElementId);

    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    const timeoutId = window.setTimeout(onTargetHandled, 2500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [expanded, onTargetHandled, replies, targetElementId]);

  if (!expanded) return null;

  if (isLoading) {
    return <p className={subtitleClass}>Loading replies...</p>;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  if (replies.length === 0) {
    return <p className={noticeClass}>No replies yet.</p>;
  }

  return (
    <ul className="mt-3 space-y-3">
      {replies.map((reply) => renderReply(loungePost, reply))}
    </ul>
  );
}

export function LoungePage() {
  const location = useLocation();
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const [newPostBody, setNewPostBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [replyingToPostId, setReplyingToPostId] = useState<number | null>(null);
  const [expandedReplyPostIds, setExpandedReplyPostIds] = useState<
    Record<number, boolean>
  >({});
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [draftBody, setDraftBody] = useState('');
  const [targetElementId, setTargetElementId] = useState<string | null>(null);
  const seenLoungePostIdsRef = useRef<Set<number>>(new Set());

  const { data, isLoading, error } = useLoungePosts();
  const createPost = useCreateLoungePost();
  const updatePost = useUpdateLoungePost();
  const deletePost = useDeleteLoungePost();
  const togglePostReaction = useToggleLoungePostReaction();
  const createReply = useCreateLoungeReply();
  const updateReply = useUpdateLoungeReply();
  const deleteReply = useDeleteLoungeReply();
  const toggleReplyReaction = useToggleLoungeReplyReaction();
  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();
  const createSubscription = useCreateSubscription();
  const deleteSubscription = useDeleteSubscription();
  const markSubscriptionSeen = useMarkSubscriptionSeen();

  const loungePosts = data?.lounge_posts ?? emptyLoungePosts;
  const actionError =
    updatePost.error ??
    deletePost.error ??
    updateReply.error ??
    deleteReply.error ??
    createBookmark.error ??
    deleteBookmark.error ??
    createSubscription.error ??
    deleteSubscription.error;

  const clearTargetElement = useCallback(() => {
    setTargetElementId(null);
  }, []);

  const markLoungePostSeen = useCallback(
    (loungePostId: number) => {
      if (seenLoungePostIdsRef.current.has(loungePostId)) return;

      seenLoungePostIdsRef.current.add(loungePostId);
      markSubscriptionSeen.mutate({
        subscribableType: 'LoungePost',
        subscribableId: loungePostId,
      });
    },
    [markSubscriptionSeen],
  );

  useEffect(() => {
    const targetId = targetIdFromHash(location.hash);
    const targetLoungePostId = loungePostIdFromLocationState(location.state);

    const frameId = window.requestAnimationFrame(() => {
      setTargetElementId(targetId);

      if (targetId?.startsWith('lounge-reply-') && targetLoungePostId) {
        setExpandedReplyPostIds((current) => ({
          ...current,
          [targetLoungePostId]: true,
        }));
      }
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [location.hash, location.state]);

  useEffect(() => {
    if (
      !targetElementId ||
      !targetElementId.startsWith('lounge-post-') ||
      !loungePosts.some((post) => `lounge-post-${post.id}` === targetElementId)
    ) {
      return;
    }

    const element = document.getElementById(targetElementId);

    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    const timeoutId = window.setTimeout(clearTargetElement, 2500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [clearTargetElement, targetElementId, loungePosts]);

  useEffect(() => {
    if (!isAuthenticated) return;

    loungePosts.forEach((post) => {
      if (expandedReplyPostIds[post.id] === true && post.subscribed) {
        markLoungePostSeen(post.id);
      }
    });
  }, [expandedReplyPostIds, isAuthenticated, loungePosts, markLoungePostSeen]);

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
          setExpandedReplyPostIds((current) => ({
            ...current,
            [loungePostId]: true,
          }));
        },
      },
    );
  }

  function setRepliesExpanded(loungePostId: number, expanded: boolean) {
    setExpandedReplyPostIds((current) => ({
      ...current,
      [loungePostId]: expanded,
    }));

    if (!expanded) return;

    const loungePost = loungePosts.find((post) => post.id === loungePostId);

    if (isAuthenticated && loungePost?.subscribed) {
      markLoungePostSeen(loungePostId);
    }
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

  function toggleBookmark(
    bookmarkableType: 'LoungePost' | 'LoungeReply',
    bookmarkableId: number,
    bookmarked: boolean,
  ) {
    const variables = {
      bookmarkableType,
      bookmarkableId,
    };

    if (bookmarked) {
      deleteBookmark.mutate(variables);
    } else {
      createBookmark.mutate(variables);
    }
  }

  function toggleSubscription(loungePost: LoungePost) {
    const variables = {
      subscribableType: 'LoungePost' as const,
      subscribableId: loungePost.id,
    };

    if (loungePost.subscribed) {
      deleteSubscription.mutate(variables);
    } else {
      createSubscription.mutate(variables);
    }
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

          {(reply.can_bookmark || reply.can_edit || reply.can_delete) &&
            editingReplyId !== reply.id && (
              <div className={actionsClass}>
                {reply.can_bookmark && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      toggleBookmark('LoungeReply', reply.id, reply.bookmarked)
                    }
                    disabled={
                      createBookmark.isPending || deleteBookmark.isPending
                    }
                  >
                    {reply.bookmarked ? 'Saved' : 'Save'}
                  </Button>
                )}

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
            const repliesExpanded = expandedReplyPostIds[post.id] === true;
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

                  {(post.can_bookmark ||
                    post.can_subscribe ||
                    post.can_edit ||
                    post.can_delete) &&
                    editingPostId !== post.id && (
                      <div className={actionsClass}>
                        {post.can_bookmark && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              toggleBookmark(
                                'LoungePost',
                                post.id,
                                post.bookmarked,
                              )
                            }
                            disabled={
                              createBookmark.isPending ||
                              deleteBookmark.isPending
                            }
                          >
                            {post.bookmarked ? 'Saved' : 'Save'}
                          </Button>
                        )}

                        {post.can_subscribe && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => toggleSubscription(post)}
                            disabled={
                              createSubscription.isPending ||
                              deleteSubscription.isPending
                            }
                          >
                            {post.subscribed ? 'Following' : 'Follow'}
                          </Button>
                        )}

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
                    <div className={repliesHeaderClass}>
                      <h2 className={repliesTitleClass}>
                        Replies ({post.replies_count})
                      </h2>

                      {(post.replies_count > 0 || repliesExpanded) && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setRepliesExpanded(post.id, !repliesExpanded)
                          }
                        >
                          {repliesToggleLabel(
                            post.replies_count,
                            repliesExpanded,
                          )}
                        </Button>
                      )}
                    </div>

                    <LoungeRepliesList
                      loungePost={post}
                      expanded={repliesExpanded}
                      targetElementId={targetElementId}
                      onTargetHandled={clearTargetElement}
                      renderReply={renderReply}
                    />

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
