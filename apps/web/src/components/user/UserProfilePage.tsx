import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { useUserProfile } from '../../hooks/queries/users/useUserProfile';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Card } from '../../ui/primitives/card/Card';
import { Button } from '../../ui/primitives/button/Button';
import { Avatar } from '../../ui/media/Avatar';
import { useCreateUserFollow } from '../../hooks/queries/userFollows/useCreateUserFollow';
import { useDeleteUserFollow } from '../../hooks/queries/userFollows/useDeleteUserFollow';
import { useCreateDirectConversation } from '../../hooks/queries/messages/useCreateDirectConversation';
import { useAuth } from '../../ui/auth/useAuth';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';
import { UserPresenceText } from '../../ui/users/UserPresenceText';
import { UserReactionControls } from './UserReactionControls';

const pageClass = 'mx-auto w-full max-w-5xl';

const gridClass = 'mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]';

const headerCardClass = 'p-6 sm:p-8';

const titleClass =
  'text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const roleClass =
  'mt-3 inline-flex rounded-full border border-zinc-300 bg-white px-3 py-1 text-xs font-medium uppercase tracking-wide text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200';

const headerActionsClass = 'mt-5 flex flex-wrap items-center gap-3';
const profileHeadingClass = 'flex flex-wrap items-center gap-4';
const profileTitleGroupClass = 'min-w-0';
const profileNameRowClass = 'flex items-center gap-2';

const statsGridClass = 'mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4';

const statCardClass =
  'rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-4 dark:border-zinc-800 dark:bg-zinc-900';

const statLabelClass =
  'text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-500';

const statValueClass =
  'mt-2 text-2xl font-semibold text-zinc-950 dark:text-zinc-50';

const sectionCardClass = 'p-6';

const sectionTitleClass =
  'text-lg font-semibold text-zinc-950 dark:text-zinc-50';

const sectionSubtitleClass = 'mt-1 text-sm text-zinc-600 dark:text-zinc-400';

const listClass = 'mt-5 space-y-3';

const itemClass =
  'rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900';

const linkClass =
  'text-sm font-medium text-zinc-950 transition hover:text-black dark:text-zinc-50 dark:hover:text-white';

const bodyClass = 'mt-2 text-sm text-zinc-700 dark:text-zinc-300';

const metaClass = 'mt-2 text-xs text-zinc-500 dark:text-zinc-500';

const emptyClass =
  'mt-5 rounded-2xl border border-dashed border-zinc-200 p-4 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400';

export function UserProfilePage() {
  const { username } = useParams({ from: '/users/$username' });
  const navigate = useNavigate();
  const { user: currentUser, status } = useAuth();
  const { data, isLoading, error } = useUserProfile(username);
  const createUserFollow = useCreateUserFollow();
  const deleteUserFollow = useDeleteUserFollow();
  const createDirectConversation = useCreateDirectConversation();
  const followError =
    createUserFollow.error ??
    deleteUserFollow.error ??
    createDirectConversation.error;

  if (isLoading) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>Profile</h1>
        <p className={subtitleClass}>Loading profile...</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  if (!data) {
    return <EmptyState title="User not found." />;
  }

  const canMessage =
    status === 'authenticated' &&
    currentUser !== null &&
    currentUser.id !== data.user.id;

  async function startDirectMessage() {
    if (!data) return;

    const response = await createDirectConversation.mutateAsync({
      userId: data.user.id,
    });

    await navigate({
      to: '/messages/$conversationId',
      params: { conversationId: String(response.conversation.id) },
    });
  }

  return (
    <div className={pageClass}>
      <Card className={headerCardClass}>
        <div className={profileHeadingClass}>
          <Avatar user={data.user} size="lg" />
          <div className={profileTitleGroupClass}>
            <div className={profileNameRowClass}>
              <h1 className={titleClass}>{data.user.username}</h1>
              <UserPresenceDot online={data.user.online} size="md" />
            </div>
            <UserPresenceText
              online={data.user.online}
              lastSeenAt={data.user.last_seen_at}
            />
            <p className={subtitleClass}>
              Public profile and community reputation.
            </p>
            <div className={roleClass}>{data.user.role}</div>
          </div>
        </div>

        {(data.user.can_follow || data.user.followed_by_current_user) && (
          <div className={headerActionsClass}>
            <Button
              variant={
                data.user.followed_by_current_user ? 'secondary' : 'primary'
              }
              onClick={() => {
                if (data.user.followed_by_current_user) {
                  deleteUserFollow.mutate({ followedId: data.user.id });
                  return;
                }

                createUserFollow.mutate({ followedId: data.user.id });
              }}
              disabled={
                createUserFollow.isPending || deleteUserFollow.isPending
              }
            >
              {data.user.followed_by_current_user ? 'Following' : 'Follow'}
            </Button>
          </div>
        )}

        {canMessage && (
          <div className={headerActionsClass}>
            <Button
              variant="secondary"
              onClick={() => void startDirectMessage()}
              disabled={createDirectConversation.isPending}
            >
              {createDirectConversation.isPending ? 'Opening...' : 'Message'}
            </Button>
          </div>
        )}

        {followError && <ErrorState error={followError} />}

        <div className={statsGridClass}>
          <div className={statCardClass}>
            <div className={statLabelClass}>Topics created</div>
            <div className={statValueClass}>{data.stats.topics_count}</div>
          </div>
          <div className={statCardClass}>
            <div className={statLabelClass}>Posts created</div>
            <div className={statValueClass}>{data.stats.posts_count}</div>
          </div>
          <div className={statCardClass}>
            <div className={statLabelClass}>Post reputation</div>
            <div className={statValueClass}>
              {data.stats.posts_reaction_score}
            </div>
          </div>
          <div className={statCardClass}>
            <div className={statLabelClass}>User reputation</div>
            <div className={statValueClass}>{data.user.reaction_score}</div>
          </div>
          <div className={statCardClass}>
            <div className={statLabelClass}>Followers</div>
            <div className={statValueClass}>{data.user.followers_count}</div>
          </div>
          <div className={statCardClass}>
            <div className={statLabelClass}>Following</div>
            <div className={statValueClass}>{data.user.following_count}</div>
          </div>
        </div>

        <UserReactionControls username={username} user={data.user} />
      </Card>

      <div className={gridClass}>
        <Card className={sectionCardClass}>
          <h2 className={sectionTitleClass}>Topics created</h2>
          <p className={sectionSubtitleClass}>Newest topics first.</p>

          {data.recent_topics.length > 0 ? (
            <ul className={listClass}>
              {data.recent_topics.map((topic) => (
                <li key={topic.id} className={itemClass}>
                  <Link
                    to="/topics/$topicId/posts"
                    params={{ topicId: String(topic.id) }}
                    className={linkClass}
                  >
                    {topic.title}
                  </Link>
                  <div className={metaClass}>
                    {topic.category_name} · {topic.created_at}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={emptyClass}>No topics yet.</div>
          )}
        </Card>

        <Card className={sectionCardClass}>
          <h2 className={sectionTitleClass}>Recent posts</h2>
          <p className={sectionSubtitleClass}>Newest posts first.</p>

          {data.recent_posts.length > 0 ? (
            <ul className={listClass}>
              {data.recent_posts.map((post) => (
                <li key={post.id} className={itemClass}>
                  <Link
                    to="/topics/$topicId/posts"
                    params={{ topicId: String(post.topic_id) }}
                    hash={`post-${post.id}`}
                    className={linkClass}
                  >
                    {post.topic_title}
                  </Link>
                  <p className={bodyClass}>{post.excerpt}</p>
                  <div className={metaClass}>
                    {post.category_name} · Score {post.reaction_score} ·{' '}
                    {post.created_at}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={emptyClass}>No posts yet.</div>
          )}
        </Card>
      </div>
    </div>
  );
}
