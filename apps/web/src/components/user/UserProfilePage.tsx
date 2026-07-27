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
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';
import { UserPresenceText } from '../../ui/users/UserPresenceText';
import { UserReactionControls } from './UserReactionControls';
import {
  pageClass,
  gridClass,
  headerCardClass,
  titleClass,
  subtitleClass,
  roleClass,
  headerActionsClass,
  profileHeadingClass,
  profileTitleGroupClass,
  profileNameRowClass,
  statsGridClass,
  statCardClass,
  statLabelClass,
  statValueClass,
  sectionCardClass,
  sectionTitleClass,
  sectionSubtitleClass,
  listClass,
  itemClass,
  linkClass,
  bodyClass,
  metaClass,
  emptyClass,
} from '../../styles/user/UserProfilePage';

const PROFILE_TITLE = 'Profile';
const LOADING_PROFILE_MESSAGE = 'Loading profile...';
const USER_NOT_FOUND_TITLE = 'User not found.';
const PROFILE_SUBTITLE = 'Public profile and community reputation.';
const FOLLOW_LABEL = 'Follow';
const FOLLOWING_LABEL = 'Following';
const MESSAGE_LABEL = 'Message';
const OPENING_MESSAGE_LABEL = 'Opening...';
const TOPICS_CREATED_TITLE = 'Topics created';
const POSTS_CREATED_TITLE = 'Posts created';
const POST_REPUTATION_TITLE = 'Post reputation';
const USER_REPUTATION_TITLE = 'User reputation';
const FOLLOWERS_TITLE = 'Followers';
const FOLLOWING_TITLE = 'Following';
const RECENT_POSTS_TITLE = 'Recent posts';
const NEWEST_TOPICS_SUBTITLE = 'Newest topics first.';
const NEWEST_POSTS_SUBTITLE = 'Newest posts first.';
const NO_TOPICS_LABEL = 'No topics yet.';
const NO_POSTS_LABEL = 'No posts yet.';
const SCORE_LABEL = 'Score';

export function UserProfilePage() {
  const { username } = useParams({ from: '/users/$username' });
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated } = useAuthAccess();
  const { data, isLoading, error } = useUserProfile(username);
  const createUserFollow = useCreateUserFollow();
  const deleteUserFollow = useDeleteUserFollow();
  const createDirectConversation = useCreateDirectConversation();
  const profileActionError =
    createUserFollow.error ??
    deleteUserFollow.error ??
    createDirectConversation.error;

  if (isLoading) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>{PROFILE_TITLE}</h1>
        <p className={subtitleClass}>{LOADING_PROFILE_MESSAGE}</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  if (!data) {
    return <EmptyState title={USER_NOT_FOUND_TITLE} />;
  }

  const profileUser = data.user;
  const profileStats = data.stats;
  const canMessage =
    isAuthenticated &&
    currentUser !== null &&
    currentUser.id !== profileUser.id;
  const canToggleFollow =
    profileUser.can_follow || profileUser.followed_by_current_user;
  const followPending =
    createUserFollow.isPending || deleteUserFollow.isPending;
  const followButtonVariant = profileUser.followed_by_current_user
    ? 'secondary'
    : 'primary';
  const followButtonLabel = profileUser.followed_by_current_user
    ? FOLLOWING_LABEL
    : FOLLOW_LABEL;
  const messageButtonLabel = createDirectConversation.isPending
    ? OPENING_MESSAGE_LABEL
    : MESSAGE_LABEL;
  const statsItems = [
    { label: TOPICS_CREATED_TITLE, value: profileStats.topics_count },
    { label: POSTS_CREATED_TITLE, value: profileStats.posts_count },
    {
      label: POST_REPUTATION_TITLE,
      value: profileStats.posts_reaction_score,
    },
    { label: USER_REPUTATION_TITLE, value: profileUser.reaction_score },
    { label: FOLLOWERS_TITLE, value: profileUser.followers_count },
    { label: FOLLOWING_TITLE, value: profileUser.following_count },
  ];

  function toggleUserFollow() {
    const variables = { followedId: profileUser.id };

    if (profileUser.followed_by_current_user) {
      deleteUserFollow.mutate(variables);
      return;
    }

    createUserFollow.mutate(variables);
  }

  async function startDirectMessage() {
    const response = await createDirectConversation.mutateAsync({
      userId: profileUser.id,
    });

    await navigate({
      to: '/messages/$conversationId',
      params: { conversationId: String(response.conversation.id) },
    });
  }

  function openDirectMessage() {
    void startDirectMessage();
  }

  return (
    <div className={pageClass}>
      <Card className={headerCardClass}>
        <div className={profileHeadingClass}>
          <Avatar user={profileUser} size="lg" />
          <div className={profileTitleGroupClass}>
            <div className={profileNameRowClass}>
              <h1 className={titleClass}>{profileUser.username}</h1>
              <UserPresenceDot online={profileUser.online} size="md" />
            </div>
            <UserPresenceText
              online={profileUser.online}
              lastSeenAt={profileUser.last_seen_at}
            />
            <p className={subtitleClass}>{PROFILE_SUBTITLE}</p>
            <div className={roleClass}>{profileUser.role}</div>
          </div>
        </div>

        {canToggleFollow && (
          <div className={headerActionsClass}>
            <Button
              variant={followButtonVariant}
              onClick={toggleUserFollow}
              disabled={followPending}
            >
              {followButtonLabel}
            </Button>
          </div>
        )}

        {canMessage && (
          <div className={headerActionsClass}>
            <Button
              variant="secondary"
              onClick={openDirectMessage}
              disabled={createDirectConversation.isPending}
            >
              {messageButtonLabel}
            </Button>
          </div>
        )}

        {profileActionError && <ErrorState error={profileActionError} />}

        <div className={statsGridClass}>
          {statsItems.map((item) => (
            <div key={item.label} className={statCardClass}>
              <div className={statLabelClass}>{item.label}</div>
              <div className={statValueClass}>{item.value}</div>
            </div>
          ))}
        </div>

        <UserReactionControls username={username} user={profileUser} />
      </Card>

      <div className={gridClass}>
        <Card className={sectionCardClass}>
          <h2 className={sectionTitleClass}>{TOPICS_CREATED_TITLE}</h2>
          <p className={sectionSubtitleClass}>{NEWEST_TOPICS_SUBTITLE}</p>

          {data.recent_topics.length > 0 ? (
            <ul className={listClass}>
              {data.recent_topics.map((topic) => {
                const topicParams = { topicId: String(topic.id) };
                const topicMeta = `${topic.category_name} · ${topic.created_at}`;

                return (
                  <li key={topic.id} className={itemClass}>
                    <Link
                      to="/topics/$topicId/posts"
                      params={topicParams}
                      className={linkClass}
                    >
                      {topic.title}
                    </Link>
                    <div className={metaClass}>{topicMeta}</div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={emptyClass}>{NO_TOPICS_LABEL}</div>
          )}
        </Card>

        <Card className={sectionCardClass}>
          <h2 className={sectionTitleClass}>{RECENT_POSTS_TITLE}</h2>
          <p className={sectionSubtitleClass}>{NEWEST_POSTS_SUBTITLE}</p>

          {data.recent_posts.length > 0 ? (
            <ul className={listClass}>
              {data.recent_posts.map((post) => {
                const postParams = { topicId: String(post.topic_id) };
                const postHash = `post-${post.id}`;
                const postMeta = `${post.category_name} · ${SCORE_LABEL} ${post.reaction_score} · ${post.created_at}`;

                return (
                  <li key={post.id} className={itemClass}>
                    <Link
                      to="/topics/$topicId/posts"
                      params={postParams}
                      hash={postHash}
                      className={linkClass}
                    >
                      {post.topic_title}
                    </Link>
                    <p className={bodyClass}>{post.excerpt}</p>
                    <div className={metaClass}>{postMeta}</div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={emptyClass}>{NO_POSTS_LABEL}</div>
          )}
        </Card>
      </div>
    </div>
  );
}
